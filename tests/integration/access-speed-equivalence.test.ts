// Migrations 0922 on made the access rules quicker and were not to change one answer. This reads the same
// generated rows with the definitions from before them (tests/fixtures/access/before-0922.sql) and with the
// ones installed now, as every login and every kind of person, and compares each answer.
//
// The old definitions are only ever put back inside a transaction that is rolled back, one for each actor,
// because they hold on to memory until it ends. The new ones are read by every login in turn in one session and
// one transaction, then again the other way round, so a plan PostgreSQL kept for one role and wrongly used for
// the next would show here as a different answer. The companies hold states no product path can reach, so they
// are deleted at the end.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PgDialect } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readableWork } from '../../packages/application/src/work-access';
import { createOrganization, openAppDatabase } from '@ensemus/database';
import { GRAPH_NODE_TYPES, type GraphNodeType } from '@ensemus/domain/knowledge';
import { traverseGraph } from '@ensemus/application/knowledge/graph';
import { traverseGraphBefore0922 } from '../fixtures/access/graph-before-0922';
import {
  accessPerson,
  fillAccessCompany,
  seedAccessCompany,
  type AccessCompanySize,
} from '../helpers/access-company';
import { makePerson } from '../helpers/product';
import { repoRoot, urls } from '../helpers/stack';

const SIZE: AccessCompanySize = {
  people: 12,
  teams: 2,
  clients: 20,
  projects: 40,
  work: 90,
  sources: 12,
  facts: 30,
};
const OTHER: AccessCompanySize = {
  people: 3,
  teams: 1,
  clients: 10,
  projects: 10,
  work: 20,
  sources: 4,
  facts: 5,
};
const FIXTURE = join(repoRoot, 'tests/fixtures/access/before-0922.sql');
const MIGRATIONS = join(repoRoot, 'packages/database/migrations');

type Actor = {
  name: string;
  login: string;
  /** A role taken on after signing in, as a fault that reached `SET ROLE` would. */
  role?: string;
  org?: string;
  member?: string;
  user?: string;
  actor?: string;
  run?: string;
  onboarding?: string;
  /** The schedule a worker is making work for, which reads only work made in the same transaction. */
  schedule?: string;
  /** The person's own rule a worker is carrying out. */
  rule?: string;
  /** Compares every viewer with every record, not only what this actor is shown. */
  everyPair?: boolean;
};
type Answers = Map<string, string>;

/** The rule as the application writes it into a list query. */
const folded = new PgDialect().sqlToQuery(readableWork(sql`w`, sql`v`)).sql;

/** What each actor is asked. The parameters are the same for both sets of definitions. */
const BY_PAIR: Record<string, string> = {
  can_read_work: `select string_agg(coalesce(knowledge.can_read_work(w,v)::text,'null'),',' order by v nulls last,w)
    from unnest($1::uuid[]) w,unnest($2::uuid[]) v`,
  folded_rule: `select string_agg(coalesce((${folded})::text,'null'),',' order by v nulls last,w)
    from unnest($1::uuid[]) w,unnest($2::uuid[]) v`,
  own_scope: `select string_agg(coalesce(knowledge.work_own_scope_readable_0419(w,v)::text,'null'),',' order by v nulls last,w)
    from unnest($1::uuid[]) w,unnest($2::uuid[]) v`,
  inherited_inputs: `select string_agg(coalesce(knowledge.inherited_work_inputs_readable(w,v)::text,'null'),',' order by v nulls last,w)
    from unnest($1::uuid[]) w,unnest($2::uuid[]) v`,
  record_readable: `select string_agg(coalesce(knowledge.structured_record_readable(split_part(r,':',1),split_part(r,':',2)::uuid,v)::text,'null'),',' order by v nulls last,r)
    from unnest($1::text[]) r,unnest($2::uuid[]) v`,
  artifact_readable: `select string_agg(coalesce(knowledge.artifact_readable(a,v)::text,'null'),',' order by v nulls last,a)
    from unnest($1::uuid[]) a,unnest($2::uuid[]) v`,
  readable_sources: `select string_agg(v::text||'='||coalesce((select string_agg(s::text,'+' order by s) from knowledge.readable_source_ids(v) s),''),',' order by v nulls last)
    from unnest($2::uuid[]) v where cardinality($1::uuid[])>=0`,
};
const ONE_EACH: Record<string, string> = {
  material_reader: `select string_agg(coalesce(work.material_reader(w)::text,'null'),',' order by w) from unnest($1::uuid[]) w`,
  work_class: `select string_agg(coalesce(knowledge.work_scope_class(w),'null'),',' order by w) from unnest($1::uuid[]) w`,
  work_base_class: `select string_agg(coalesce(knowledge.work_scope_base_class_0419(w),'null'),',' order by w) from unnest($1::uuid[]) w`,
};
const PREREQUISITES = `select string_agg(coalesce(work.prerequisite_status(d.dependent_id,d.prerequisite_id),'null'),',' order by d.dependent_id,d.prerequisite_id) from work.work_dependencies d`;
const RECORD_CLASS = `select string_agg(coalesce(knowledge.structured_record_class(split_part(r,':',1),split_part(r,':',2)::uuid),'null'),',' order by r) from unnest($1::text[]) r`;
const FACT_SUBJECT = `select string_agg(coalesce(knowledge.can_read_fact_subject(r)::text,'null'),',' order by n) from unnest($1::text[]) with ordinality x(r,n)`;
/** Every table whose row rules reach the changed definitions, and the tables whose own rules changed. */
const TABLES: Record<string, string> = {
  'work.work_units': 'id::text',
  'work.approvals': 'id::text',
  'work.work_transitions': 'id::text',
  'work.work_comments': 'id::text',
  'work.work_artifacts': "work_unit_id::text||'/'||artifact_id::text",
  'work.artifacts': 'id::text',
  'work.projects': 'id::text',
  'work.clients': 'id::text',
  'work.client_readers': "client_id::text||'/'||membership_id::text",
  'work.work_assignments': "work_unit_id::text||'/'||membership_id::text",
  'knowledge.facts': 'id::text',
  'knowledge.sources': 'id::text',
  'knowledge.structured_record_catalog': 'record_kind||record_id::text',
  'knowledge.structured_work_assignments': "work_unit_id::text||'/'||membership_id::text",
  'platform.notifications': 'id::text',
  'platform.tombstones': 'target_type||target_id::text',
  'org.memberships': 'id::text',
  'identity.users': 'id::text',
  'ai.agent_runs': 'id::text',
  'ai.delegated_input_receipts': 'child_run_id::text',
  'ai.delegated_work_births': 'child_run_id::text',
  'ai.unproven_child_work_inputs': 'child_run_id::text',
};

/** One at a time: the old rules took over 2 GB of memory to read every link of 120 Work Units at once. */
const RELATIONS = [
  'for_client',
  'in_project',
  'part_of',
  'accountable_for',
  'assigned_to',
  'member_of',
  'mentions',
];

/**
 * Plans one statement of each kind on every table with row rules, as every login, and keeps what PostgreSQL
 * says. Reading cannot show everything: a subquery added to one policy can make a write to another table
 * refer back to itself, which PostgreSQL refuses (42P17) before it looks at a row.
 */
const PLAN_EVERY_COMMAND = `do $sweep$
declare login record;tab record;item record;me text:=current_user;reads text;writes text;adds text;said text;begin
  create temp table planned(login text,tab text,command text,said text) on commit drop;
  for login in select rolname from pg_roles where rolname like 'ensemus%' and not rolsuper and not rolbypassrls loop
    for tab in select c.oid,c.oid::regclass::text as name from pg_class c where c.relrowsecurity and c.relkind in ('r','p') loop
      select min(quote_ident(attname)) filter(where has_column_privilege(login.rolname,tab.oid,attnum,'select')),
        min(quote_ident(attname)) filter(where attgenerated='' and attidentity<>'a' and has_column_privilege(login.rolname,tab.oid,attnum,'update')),
        min(quote_ident(attname)) filter(where attgenerated='' and attidentity<>'a' and has_column_privilege(login.rolname,tab.oid,attnum,'insert'))
        into reads,writes,adds from pg_attribute where attrelid=tab.oid and attnum>0 and not attisdropped;
      for item in select * from (values
        ('select','select '||reads||' from '||tab.name),
        ('delete',case when has_table_privilege(login.rolname,tab.oid,'delete') then 'delete from '||tab.name||coalesce(' where '||reads||' is not null','') end),
        ('update','update '||tab.name||' set '||writes||'=null'||coalesce(' where '||reads||' is not null','')),
        ('insert','insert into '||tab.name||'('||adds||') values(null)'),
        ('insert and read','insert into '||tab.name||'('||adds||') values(null) on conflict do nothing returning '||reads)
      ) x(command,statement) where statement is not null loop
        said:='planned';
        begin
          execute format('set local role %I',login.rolname);
          execute 'explain '||item.statement;
        exception when others then said:=sqlstate||' '||sqlerrm;
        end;
        execute format('set local role %I',me);
        insert into planned values(login.rolname,tab.name,item.command,said);
      end loop;
    end loop;
  end loop;
end $sweep$`;

describe('the quicker access rules give the answers the old ones gave', () => {
  let su: pg.Client;
  let orgA: string;
  let orgB: string;
  let actors: Actor[];
  let work: string[];
  let viewers: (string | null)[];
  let records: string[];
  let files: string[];
  let subjects: (string | null)[];

  const list = async (text: string, values: unknown[] = []) =>
    (await su.query<{ v: string }>(text, values)).rows.map((row) => row.v);
  const person = async (org: string, n: number) => {
    const { rows } = await su.query<{ id: string; user_id: string }>(
      'select id,user_id from org.memberships where organization_id=$1 order by created_at,id offset $2 limit 1',
      [org, n],
    );
    return { org, member: rows[0]!.id, user: rows[0]!.user_id };
  };

  beforeAll(async () => {
    const app = openAppDatabase(urls.app());
    try {
      const make = async (label: string) =>
        (
          await createOrganization(app.db, {
            userId: (await makePerson(label)).userId,
            name: 'Generated equivalence company',
            commercialMode: 'sovereign',
          })
        ).organizationId;
      orgA = await make('speed-a');
      orgB = await make('speed-b');
    } finally {
      await app.close();
    }
    su = new pg.Client({ connectionString: urls.superuser() });
    await su.connect();
    await su.query('begin');
    for (const [org, size] of [
      [orgB, OTHER],
      [orgA, SIZE],
    ] as const) {
      await su.query(`select set_config('app.organization_id',$1,true)`, [org]);
      await su.query(
        `update org.memberships set created_at=now()-interval '400 days' where organization_id=$1`,
        [org],
      );
      await fillAccessCompany(su, org, size);
    }
    await oddStates();
    await su.query('commit');
    await su.query('analyze');

    const inA = 'where organization_id=$1 order by id';
    work = [
      ...(await list(`select id::text v from work.work_units ${inA}`, [orgA])),
      ...(await list(`select id::text v from work.work_units ${inA} limit 3`, [orgB])),
      '00000000-0000-4000-8000-000000000000',
    ];
    viewers = [
      ...(await list(`select id::text v from org.memberships ${inA}`, [orgA])),
      ...(await list(`select id::text v from org.memberships ${inA} limit 2`, [orgB])),
      null,
    ];
    records = await list(
      `select record_kind||':'||record_id v from knowledge.structured_record_catalog where organization_id=$1 order by 1`,
      [orgA],
    );
    files = await list(`select id::text v from work.artifacts ${inA}`, [orgA]);
    const some = records.filter((_, i) => i % 3 === 0);
    subjects = [
      ...some,
      ...(await list(`select 'knowledge_source:'||id v from knowledge.sources ${inA}`, [orgA])),
      ...(await list(`select 'membership:'||id v from org.memberships ${inA}`, [orgA])),
      ...(await list(`select 'team:'||id v from org.teams ${inA}`, [orgA])),
      ...(await list(`select 'client:'||id v from work.clients ${inA} limit 2`, [orgB])),
      // The spellings a reference can come in. Only the one PostgreSQL itself writes ever matched.
      ...some.slice(0, 4).map((ref) => ref.replace(/:(.*)$/, (_, id) => `:${id.toUpperCase()}`)),
      ...some.slice(0, 4).map((ref) => `${ref}:more`),
      ...some.slice(0, 2).map((ref) => `${ref}\n`),
      ...some.slice(0, 2).map((ref) => ref.replaceAll('-', '')),
      ...some.slice(0, 2).map((ref) => ref.replace(/:(.*)$/, ':{$1}')),
      'client:',
      'client',
      'client:not-an-id',
      'nothing:00000000-0000-4000-8000-000000000000',
      '',
      null,
    ];

    const owner = await person(orgA, 0);
    const admin = await person(orgA, 1);
    const members = [await person(orgA, 3), await person(orgA, 6), await person(orgA, 9)];
    const left = await person(orgA, SIZE.people);
    const stranger = await person(orgB, 0);
    const runs = await list(
      `select id::text v from ai.agent_runs where organization_id=$1 and parent_run_id is null order by created_at`,
      [orgA],
    );
    const onboarding = await list(
      `select id::text v from work.client_onboardings where organization_id=$1`,
      [orgA],
    );
    const schedules = await list(
      `select id::text v from work.work_schedules where organization_id=$1 order by status`,
      [orgA],
    );
    const rules = await list(
      `select id::text v from work.automation_rules where organization_id=$1 order by status`,
      [orgA],
    );
    const web = { login: 'ensemus_app', actor: 'user' };
    actors = [
      { name: 'owner', ...web, ...owner, everyPair: true },
      { name: 'administrator', ...web, ...admin },
      ...members.map((who, i) => ({ name: `member ${i + 1}`, ...web, ...who })),
      { name: 'someone who left', ...web, ...left },
      { name: 'another company, as itself', ...web, ...stranger },
      { name: 'another company, naming this one', ...web, ...stranger, org: orgA },
      {
        name: 'one person with the membership of another',
        ...web,
        ...owner,
        user: members[0]!.user,
      },
      { name: 'nobody', login: 'ensemus_app' },
      { name: 'web saying it is a service', login: 'ensemus_app', org: orgA, actor: 'service' },
      { name: 'web saying it is an agent', login: 'ensemus_app', ...owner, actor: 'agent' },
      { name: 'web saying nothing about itself', login: 'ensemus_app', ...owner },
      ...['worker', 'connector', 'knowledge', 'agent'].flatMap((login) => [
        {
          name: `${login} service`,
          login: `ensemus_${login}`,
          org: orgA,
          actor: 'service',
          everyPair: login === 'worker' || login === 'agent',
        },
        {
          name: `${login} with a person's bindings`,
          login: `ensemus_${login}`,
          ...owner,
          actor: 'user',
        },
        {
          name: `${login} after taking the web role`,
          login: `ensemus_${login}`,
          role: 'ensemus_app',
          ...owner,
          actor: 'user',
        },
      ]),
      { name: 'delegated with no purpose', login: 'ensemus_worker', ...owner, actor: 'delegated' },
      {
        name: 'delegated for an onboarding',
        login: 'ensemus_worker',
        ...owner,
        actor: 'delegated',
        onboarding: onboarding[0]!,
      },
      ...[
        { name: 'delegated for a schedule', schedule: schedules[0]! },
        { name: 'delegated for a paused schedule', schedule: schedules[1]! },
        { name: 'delegated for a rule', rule: rules[0]! },
        { name: 'delegated for a paused rule', rule: rules[1]! },
      ].map((purpose) => ({
        login: 'ensemus_worker',
        ...members[0]!,
        actor: 'delegated',
        ...purpose,
      })),
      {
        name: "delegated for someone else's schedule and rule",
        login: 'ensemus_worker',
        ...owner,
        actor: 'delegated',
        schedule: schedules[0]!,
        rule: rules[0]!,
      },
      {
        name: 'web naming a schedule and a rule',
        ...web,
        ...left,
        schedule: schedules[0]!,
        rule: rules[0]!,
      },
      ...runs.map((run, i) => ({
        name: `agent on run ${i + 1}`,
        login: 'ensemus_agent',
        ...(i % 2 === 0 ? owner : members[0]!),
        actor: 'agent',
        run,
      })),
      { name: 'agent with no run', login: 'ensemus_agent', ...owner, actor: 'agent' },
    ];
  }, 300_000);

  afterAll(async () => {
    await su?.query('rollback').catch(() => undefined);
    if (orgA && orgB) await forget([orgA, orgB]);
    await su?.end();
  });

  /** Every row of these companies, past the rules that keep such rows, so no later test meets them. */
  async function forget(organizations: string[]) {
    await su.query('begin');
    await su.query('set local session_replication_role=replica');
    const tables = await list(
      `select c.oid::regclass::text v from pg_class c join pg_attribute a on a.attrelid=c.oid
        where a.attname='organization_id' and not a.attisdropped and c.relkind='r' and not c.relispartition`,
    );
    for (const table of tables)
      await su.query(`delete from ${table} where organization_id::text=any($1::text[])`, [
        organizations,
      ]);
    await su.query('delete from org.organizations where id=any($1::uuid[])', [organizations]);
    await su.query('commit');
  }

  /** States a real company reaches slowly or never: put away, mislaid, handed down by an assistant. */
  async function oddStates() {
    const hash = (text: string) => `encode(sha256(convert_to(${text},'UTF8')),'hex')`;
    const run = (text: string, values: unknown[] = [orgA]) => su.query(text, values);
    await run(`set local session_replication_role=replica`, []);
    await run(`create temp table numbered_work as select id,classification,owner_membership_id owner,row_number() over(order by created_at desc,id)::int n
      from work.work_units where organization_id=$1`);
    const people = await list(
      `select id::text v from org.memberships where organization_id=$1 order by created_at,id limit 4`,
      [orgA],
    );
    // Which records these fall on changes with their ids. Restricted work of the member whose schedule and rule
    // are asked about below is left out, so they always have something those two may not read. So are the two
    // pieces of work the onboarding below is for (70 and 71), so it always has something it may read.
    await run(
      `create temp table numbered_record as select record_kind kind,record_id id,row_number() over(partition by record_kind order by record_id)::int n
      from knowledge.structured_record_catalog where organization_id=$1
        and record_id not in (select id from numbered_work where (owner=$2 and classification='restricted') or n in (70,71))`,
      [orgA, people[3]],
    );
    // Deleted, with and without the catalog having caught up.
    await run(`insert into platform.tombstones (organization_id,target_type,target_id,reason_code)
      select $1,kind,id,'GENERATED' from numbered_record where (kind='work_unit' and n in (5,50)) or (kind in ('client','project') and n=4)`);
    await run(`update knowledge.structured_record_catalog c set alive=false from numbered_record r
      where c.organization_id=$1 and c.record_kind=r.kind and c.record_id=r.id and ((r.kind='work_unit' and r.n in (6,60)) or (r.kind in ('client','project') and r.n=6))`);
    // Catalog rows whose parent is missing, or is not the one the record itself names.
    await run(`update knowledge.structured_record_catalog c set parent_record_id=gen_random_uuid() from numbered_record r
      where c.organization_id=$1 and c.record_kind=r.kind and c.record_id=r.id and r.kind in ('work_unit','project') and r.n=8`);
    await run(`update knowledge.structured_record_catalog c set parent_record_id=(select id from numbered_record where kind='project' and n=2) from numbered_record r
      where c.organization_id=$1 and c.record_kind='work_unit' and r.kind='work_unit' and c.record_id=r.id and r.n between 10 and 14`);
    // Company records of each class, under types of each class.
    await run(
      `create temp table record_type as select gen_random_uuid() id,c,n from unnest(array['public','internal','confidential','restricted']) with ordinality x(c,n)`,
      [],
    );
    await run(
      `insert into objects.type_acl_catalog (organization_id,type_id,classification) select $1,id,c from record_type`,
    );
    await run(`insert into knowledge.structured_record_catalog (organization_id,record_kind,record_id,classification,owner_membership_id,parent_record_id,alive)
      select $1,'object_record',gen_random_uuid(),a.c,(select owner from numbered_work where n=a.n*5+b.n),b.id,not (a.n=1 and b.n=1) from record_type a,record_type b`);
    // Work handed down by an assistant, with what it was born from: good, missing, altered, redacted, unreadable.
    await run(
      `create temp table child as select w.id work,w.classification class,w.n,gen_random_uuid() run,gen_random_uuid() parent,gen_random_uuid() proposal,
      gen_random_uuid() snapshot,${hash('w.id::text')} body from numbered_work w where w.n between 20 and 55`,
      [],
    );
    await run(`insert into ai.delegated_work_births (organization_id,work_unit_id,child_run_id,parent_run_id,parent_work_unit_id,proposal_id,snapshot_id,birth_content_sha256,classification)
      select $1,work,run,parent,(select id from numbered_work where n=1),proposal,snapshot,case when mod(n,9)=2 then ${hash("'altered'")} else body end,class from child where mod(n,9)<>1`);
    await run(`insert into ai.delegated_input_receipts (organization_id,child_run_id,parent_run_id,child_work_unit_id,proposal_id,snapshot_id,original_step_id,original_attempt,
        tool_step_number,request_sha256,proposal_payload_sha256,birth_content_sha256,input_inventory,inventory_sha256,classification,redacted_at,redacted_version,disposition_sha256,
        redaction_scope_kind,redaction_scope_id)
      select $1,c.run,c.parent,c.work,c.proposal,c.snapshot,gen_random_uuid(),1,1,c.body,c.body,c.body,
        jsonb_build_array(jsonb_build_object('kind','authority_'||r.kind,'id',r.id,'classification',case mod(c.n,4) when 0 then 'public' when 1 then 'internal' when 2 then 'confidential' else 'restricted' end)),
        c.body,case when mod(c.n,9)=4 then 'restricted' when mod(c.n,9)=5 then 'public' else c.class end,
        case when mod(c.n,9)=6 then now() end,case when mod(c.n,9)=6 then 1 end,case when mod(c.n,9)=6 then c.body end,
        case when mod(c.n,9)=6 then 'work_unit' end,case when mod(c.n,9)=6 then c.work end
      from child c join numbered_record r on r.kind=(array['work_unit','project','client'])[1+mod(c.n,3)] and r.n=1+mod(c.n,18) where mod(c.n,9)<>3`);
    // The parsed copy the resolver walks, made by the same parser that reads the inventory.
    await run(`insert into ai.delegated_input_refs (organization_id,child_run_id,proof_key_sha256,ref_kind,ref_id,content_sha256,classification,source_id,document_id,proof_kind,fact_package_id)
      select $1,receipt.child_run_id,ref.* from ai.delegated_input_receipts receipt cross join lateral ai.delegated_frozen_refs(receipt.input_inventory) ref where receipt.organization_id=$1`);
    await run(`insert into ai.unproven_child_work_inputs (organization_id,work_unit_id,child_run_id,parent_run_id)
      select $1,id,gen_random_uuid(),gen_random_uuid() from numbered_work where n in (15,16)`);
    const runRow = (
      cells: string,
    ) => `insert into ai.agent_runs (organization_id,id,work_unit_id,agent_version_id,parent_run_id,initiator_membership_id,
        service_identity_id,status,effective_classification,max_model_turns,max_tool_calls,max_total_tokens,max_cost_micros,timeout_seconds,delegated_scopes,created_at) ${cells}`;
    const limits = `'internal',5,5,1000,1000,60,'{}'::jsonb`;
    // A child run nothing accounts for, then root runs: just queued, and admitted with its inputs on record.
    await run(
      runRow(
        `select $1,gen_random_uuid(),id,gen_random_uuid(),gen_random_uuid(),owner,gen_random_uuid(),'completed',${limits},now() from numbered_work where n=17`,
      ),
    );
    await su.query(
      runRow(`select $1,gen_random_uuid(),w.id,gen_random_uuid(),null,case when mod(w.n,2)=0 then $2::uuid else $3::uuid end,gen_random_uuid(),
        case when w.n<64 then 'queued' else 'running' end,${limits},now()+w.n*interval '1 second' from numbered_work w where w.n between 62 and 66`),
      [orgA, people[0], people[3]],
    );
    // What each of those may read: nothing on record, internal, confidential, nothing on record, and a scope
    // nobody can read.
    await run(`insert into ai.agent_versions (organization_id,id,definition_id,version_number,spec,spec_sha256,evaluation_report_sha256,policy_version,max_cost_micros,published_by_membership_id)
      select r.organization_id,r.agent_version_id,gen_random_uuid(),1,jsonb_build_object('context',jsonb_build_object('allowed_scopes',jsonb_build_array(
          case w.n when 63 then 'data.internal.read' when 64 then 'data.confidential.read' else 'data.everything' end))),
        ${hash("'spec'")},${hash("'report'")},'v1',0,r.initiator_membership_id
      from ai.agent_runs r join numbered_work w on w.id=r.work_unit_id where r.organization_id=$1 and r.parent_run_id is null and w.n in (63,64,66)`);
    await run(`insert into ai.run_input_checkpoints (organization_id,run_id,history_complete,protocol_version)
      select $1,id,true,'v1' from ai.agent_runs where organization_id=$1 and parent_run_id is null`);
    await run(`insert into ai.run_authority_checkpoints (organization_id,run_id,work_unit_id,agent_version_id,initiator_membership_id,history_complete,protocol_version)
      select r.organization_id,r.id,r.work_unit_id,r.agent_version_id,r.initiator_membership_id,true,'authority-v1' from ai.agent_runs r join numbered_work w on w.id=r.work_unit_id
      where r.organization_id=$1 and r.parent_run_id is null and w.n in (63,64,66)`);
    // A client onboarding the founder asked for.
    await su.query(
      `insert into work.client_onboardings (organization_id,deal_ref,client_id,project_id,work_unit_id,state,requested_by_membership_id,brief_work_unit_id)
       select $1,'generated-deal',(select id from numbered_record where kind='client' and n=1),(select id from numbered_record where kind='project' and n=1),
         (select id from numbered_work where n=70),'started',$2,(select id from numbered_work where n=71)`,
      [orgA, people[0]],
    );
    await run(`insert into platform.domain_events (organization_id,event_type,aggregate_type,aggregate_id,aggregate_version,actor_type,actor_id,classification,payload)
      select $1,'client_onboarding.requested','client_onboarding',id,1,'membership',requested_by_membership_id,'internal','{}'::jsonb from work.client_onboardings where organization_id=$1`);
    // One member's schedule that starts an assistant, and a rule of theirs that has just fired on every Work
    // Unit, each live and paused.
    for (const status of ['active', 'paused']) {
      await su.query(
        `insert into work.work_schedules (organization_id,created_by_membership_id,title,classification,rule,next_due_at,status,agent_version_id)
         values ($1,$2,'Generated schedule','internal','{}'::jsonb,now(),$3,gen_random_uuid())`,
        [orgA, people[3], status],
      );
      await su.query(
        `with rule as (insert into work.automation_rules (organization_id,name,created_by_membership_id,status,definition)
           values ($1,'Generated rule',$2,$3,'{}'::jsonb) returning id)
         insert into work.automation_firings (organization_id,rule_id,fire_key,work_unit_id)
         select $1,rule.id,w.id::text,w.id from rule,numbered_work w`,
        [orgA, people[3], status],
      );
    }
    await run('drop table numbered_work,numbered_record,record_type,child', []);
    await run(`set local session_replication_role=origin`, []);
  }

  /** One question in its own savepoint. A refusal is an answer too, named by its code. */
  async function ask(text: string, values: unknown[]) {
    await su.query('savepoint question');
    try {
      const { rows } = await su.query({ text, values, rowMode: 'array' });
      return String(rows[0]?.[0] ?? 'nothing');
    } catch (error) {
      await su.query('rollback to savepoint question');
      return `refused ${(error as { code?: string }).code}`;
    }
  }

  async function answers(order: readonly Actor[]): Promise<Answers> {
    const found: Answers = new Map();
    for (const who of order) {
      await su.query('savepoint actor');
      if (who.schedule) {
        // Work made in this very transaction, as a schedule's is. Every class, and odd states with it.
        await su.query('set local session_replication_role=replica');
        await su.query('update work.work_units set created_at=now() where organization_id=$1', [
          orgA,
        ]);
        await su.query('set local session_replication_role=origin');
      }
      await su.query(`set local session authorization ${who.login}`);
      if (who.role) await su.query(`set local role ${who.role}`);
      for (const [name, value] of Object.entries({
        'app.organization_id': who.org ?? '',
        'app.user_id': who.user ?? '',
        'app.membership_id': who.member ?? '',
        'app.actor_type': who.actor ?? '',
        'app.agent_run_id': who.run ?? '',
        'app.agent_input_protocol': who.run ? 'v1' : '',
        'app.agent_scope_protocol': who.run ? `scoped-v1:${who.run}` : '',
        'app.agent_authority_protocol': who.run ? `authority-v1:${who.run}` : '',
        'app.client_onboarding_id': who.onboarding ?? '',
        'app.work_schedule_id': who.schedule ?? '',
        'app.standing_instruction_kind': who.rule ? 'rule' : '',
        'app.standing_instruction_ref': who.rule ?? '',
      }))
        await su.query('select set_config($1,$2,true)', [name, value]);
      const keep = async (question: string, text: string, values: unknown[] = []) =>
        found.set(`${who.name}: ${question}`, await ask(text, values));
      await keep('prerequisite_status', PREREQUISITES);
      // For the viewers: everyone, or only themselves. For the records: everything there is.
      const asked = who.everyPair ? viewers : [who.member ?? null];
      for (const [question, text] of Object.entries(BY_PAIR))
        await keep(question, text, [
          question === 'record_readable'
            ? records
            : question === 'artifact_readable'
              ? files
              : work,
          asked,
        ]);
      for (const [question, text] of Object.entries(ONE_EACH))
        await keep(question, text, text.includes('$1') ? [work] : []);
      await keep('prerequisite_status, asked last', PREREQUISITES);
      await keep('record_class', RECORD_CLASS, [records]);
      // A few to a statement, because the old rule kept the memory of each one until the statement ended.
      for (let at = 0; at < subjects.length; at += 6)
        await keep(`fact_subject ${at}`, FACT_SUBJECT, [subjects.slice(at, at + 6)]);
      for (const [table, key] of Object.entries(TABLES))
        await keep(
          table,
          `select count(*)||' '||coalesce(string_agg(k,',' order by k),'') from (select ${key} k from ${table}) rows`,
        );
      for (const relation of RELATIONS)
        await keep(
          `graph_links ${relation}`,
          `select count(*)||' '||coalesce(string_agg(k,',' order by k),'') from (select from_id::text||to_id::text||origin k from knowledge.graph_links where relation='${relation}') rows`,
        );
      await su.query('rollback to savepoint actor');
    }
    return found;
  }

  it('names in its fixture every definition the new migrations replaced', () => {
    const replaced = new Set<string>();
    for (const file of readdirSync(MIGRATIONS).filter((name) => /^092[2-5]_access_/.test(name)))
      for (const [, kind, name, on] of readFileSync(join(MIGRATIONS, file), 'utf8').matchAll(
        /^(CREATE OR REPLACE FUNCTION|ALTER POLICY) ([\w.]+)(?: ON ([\w.]+))?/gm,
      ))
        replaced.add(`${kind} ${name}${on ? ` ON ${on}` : ''}`);
    const kept = new Set(
      [
        ...readFileSync(FIXTURE, 'utf8').matchAll(
          /^(CREATE OR REPLACE FUNCTION|ALTER POLICY) ([\w.]+)(?: ON ([\w.]+))?/gm,
        ),
      ].map(([, kind, name, on]) => `${kind} ${name}${on ? ` ON ${on}` : ''}`),
    );
    expect(replaced.size).toBeGreaterThan(0);
    expect([...kept].toSorted()).toEqual([...replaced].toSorted());
  });

  it('lets every login still plan every read and write it could', async () => {
    const plans = async (before: boolean) => {
      await su.query('begin');
      try {
        if (before) await su.query(readFileSync(FIXTURE, 'utf8'));
        await su.query(PLAN_EVERY_COMMAND);
        return await list(
          `select concat_ws(' | ',login,command,tab,said) v from planned order by 1`,
        );
      } finally {
        await su.query('rollback');
      }
    };
    const now = await plans(false);
    expect(now.length).toBeGreaterThan(5000);
    expect(now.filter((plan) => !plan.endsWith(' | planned'))).toEqual([]);
    expect(now).toEqual(await plans(true));
  }, 300_000);

  it('never answers one person from a table made for another', async () => {
    // A hashed subplan PostgreSQL has copied keeps the last person's assignments for the next (0922). Which
    // rows show it depends on the plan, so this looks at the plan, and the comparison below at the answers.
    await su.query('begin');
    try {
      await su.query('set local role ensemus_app');
      await su.query(`select set_config('app.organization_id',$1,true)`, [orgA]);
      const { rows } = await su.query({
        text: `explain ${BY_PAIR['folded_rule']}`,
        values: [work, viewers],
        rowMode: 'array',
      });
      const plan = rows.flat().join('\n');
      expect(plan).toContain('SubPlan');
      expect(plan).not.toContain('hashed SubPlan');
    } finally {
      await su.query('rollback');
    }
  });

  it('answers the same for every login, person, class and odd state', async () => {
    await su.query('begin');
    const now = await answers(actors);
    // The other way round, so no answer leans on which role was planned for first.
    const again = await answers(actors.toReversed());
    await su.query('rollback');
    const old = readFileSync(FIXTURE, 'utf8');
    const before: Answers = new Map();
    for (const who of actors) {
      await su.query('begin');
      await su.query(old);
      for (const [question, answer] of await answers([who])) before.set(question, answer);
      await su.query('rollback');
    }

    const differs = (a: Answers, b: Answers) =>
      [...a.keys()]
        .filter((question) => a.get(question) !== b.get(question))
        // The one answer that did depend on what was asked before it, below.
        .filter((question) => !question.endsWith('asked last'))
        .map((question) => `${question}: ${a.get(question)} / ${b.get(question)}`);
    expect(now.size).toBe(before.size);
    expect(differs(before, now)).toEqual([]);
    expect(differs(before, again)).toEqual([]);

    // work.prerequisite_status runs as another role. The old rules, asked first by the person and then by it in
    // one transaction, could answer it with a plan made for the person's role, and so show the status of work
    // its reader may not open. Asked first it gave the answer the rules spell out, which is compared above. The
    // new rules give that one whenever they are asked.
    for (const who of actors)
      for (const round of [now, again])
        expect
          .soft(round.get(`${who.name}: prerequisite_status, asked last`), who.name)
          .toBe(before.get(`${who.name}: prerequisite_status`));

    // The form a list query carries is the same rule as the function it stands for.
    for (const who of actors)
      expect
        .soft(now.get(`${who.name}: folded_rule`), who.name)
        .toBe(now.get(`${who.name}: can_read_work`));

    // The comparison means something only if the rows let some people in and keep others out.
    const share = (question: string) => {
      const all = (before.get(question) ?? '').split(',');
      return all.filter((answer) => answer === 'true').length / all.length;
    };
    for (const question of [
      'owner: can_read_work',
      'owner: record_readable',
      'owner: artifact_readable',
    ]) {
      expect.soft(share(question), question).toBeGreaterThan(0.1);
      expect.soft(share(question), question).toBeLessThan(0.95);
    }
    const rows = (who: string, table = 'work.work_units') =>
      Number((before.get(`${who}: ${table}`) ?? '').split(' ')[0]);
    expect.soft(rows('owner')).toBeGreaterThan(rows('member 1'));
    expect.soft(rows('member 1')).toBeGreaterThan(0);
    for (const who of [
      'someone who left',
      'another company, naming this one',
      'nobody',
      'web saying it is a service',
      'web saying it is an agent',
      "worker with a person's bindings",
      'knowledge service',
      'delegated with no purpose',
      'delegated for a paused schedule',
      'delegated for a paused rule',
      "delegated for someone else's schedule and rule",
      'web naming a schedule and a rule',
    ])
      expect.soft(rows(who), who).toBe(0);
    expect.soft(rows('worker service')).toBeGreaterThan(0);
    expect.soft(rows('delegated for an onboarding')).toBeGreaterThan(0);
    // Those two readers let through some of the person's work and not all of it.
    expect.soft(rows('delegated for a schedule')).toBeGreaterThan(0);
    expect.soft(rows('delegated for a schedule')).toBeLessThan(rows('member 1'));
    expect.soft(rows('delegated for a rule')).toBeGreaterThan(0);
    expect.soft(rows('delegated for a rule')).toBeLessThan(rows('member 1'));
    expect.soft(rows('agent on run 2')).toBeGreaterThan(0);
    expect.soft(rows('agent on run 3')).toBeGreaterThan(0);
  }, 1_200_000);
});

describe('the narrowed graph query finds what the whole one found', () => {
  const NAME = 'Generated graph equivalence company';
  let app: ReturnType<typeof openAppDatabase>;
  let su: pg.Client;
  let organizationId: string;

  beforeAll(async () => {
    app = openAppDatabase(urls.app());
    su = new pg.Client({ connectionString: urls.superuser() });
    await su.connect();
    ({ organizationId } = await seedAccessCompany(app.db, NAME, {
      people: 6,
      teams: 2,
      clients: 5,
      projects: 8,
      work: 25,
      sources: 6,
      facts: 12,
    }));
  }, 120_000);
  afterAll(async () => {
    await app?.close();
    await su?.end();
  });

  it('for every kind of start, choice of types, depth and limit, and for two people', async () => {
    // A company this size has four confidential Work Units and none restricted. Person 4 owns none of them and is
    // on one, so the other three are always starts they cannot see.
    const { rows: starts } = await su.query<{ type: GraphNodeType; id: string }>(
      `select * from (select 'client' type,id from work.clients where organization_id=$1 order by id limit 3) a
       union all select * from (select 'project',id from work.projects where organization_id=$1 order by id limit 2) b
       union all select * from (select 'work_unit',id from work.work_units where organization_id=$1 order by id limit 3) c
       union all select * from (select 'work_unit',id from work.work_units where organization_id=$1 and classification in ('confidential','restricted') order by id limit 4) g
       union all select * from (select 'membership',id from org.memberships where organization_id=$1 order by created_at,id limit 2) d
       union all select * from (select 'team',id from org.teams where organization_id=$1 order by id limit 1) e
       union all select * from (select 'knowledge_source',id from knowledge.sources where organization_id=$1 order by id limit 2) f`,
      [organizationId],
    );
    const choices: (readonly GraphNodeType[])[] = [
      ['knowledge_source', 'membership', 'team'],
      ['work_unit'],
      ['client', 'project'],
      GRAPH_NODE_TYPES,
    ];
    let found = 0;
    let hidden = 0;
    let cut = 0;
    let turn = 0;
    for (const n of [0, 4]) {
      const context = await accessPerson(app.db, organizationId, n);
      for (const from of starts)
        for (const types of choices)
          for (const [depth, limit, relations] of [
            [1, 200, null],
            [3, 200, null],
            [2, 4, null],
            [2, 200, ['in_project', 'assigned_to']],
          ] as const) {
            // Every pairing would take minutes with the old query. Alternate ones meet each choice several times.
            if (turn++ % 3 !== 0) continue;
            const asked = { from, relations, types, depth, limit };
            const before = await traverseGraphBefore0922(app.db, context, asked);
            const now = await traverseGraph(app.db, context, {
              from,
              ...(relations ? { relations } : {}),
              nodeTypes: types,
              depth,
              limit,
            }).catch((error: unknown) => (error as { code?: string }).code);
            if (!before?.rootExists) {
              hidden++;
              expect(now, JSON.stringify(asked)).toBe('NOT_FOUND');
              continue;
            }
            const { nodes, edges, truncated } = before;
            expect(now, JSON.stringify(asked)).toEqual({ nodes, edges, truncated });
            found += (nodes as unknown[]).length;
            cut += truncated ? 1 : 0;
          }
    }
    expect(found).toBeGreaterThan(200);
    expect(hidden).toBeGreaterThan(0);
    expect(cut).toBeGreaterThan(0);
  }, 600_000);
});
