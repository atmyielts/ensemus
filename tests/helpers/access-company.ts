// One invented company of any size, written in bulk for the access measurement and the access equivalence
// test. Every name, body and ID is generated. Rows go in as the test superuser with the real triggers on and
// the tenant bound, so the catalogs the access rules read are filled the way the product fills them. Company
// knowledge is the exception: each source and fact must come from its own signed-in person, so those rows go
// in with the triggers off. The access rules read them directly and keep no catalog of them.
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { createOrganization, resolveTenantContext, type AppDatabase } from '@ensemus/database';
import { inFixtureTenant } from './fixture-tenant';
import { urls } from './stack';

export type AccessCompanySize = {
  people: number;
  teams: number;
  clients: number;
  projects: number;
  work: number;
  sources: number;
  facts: number;
};

/** The size the pages are meant to stay quick at. */
export const LARGE_COMPANY: AccessCompanySize = {
  people: 60,
  teams: 8,
  clients: 40,
  projects: 80,
  work: 1_000,
  sources: 60,
  facts: 60,
};

const CLASS = `(array['public','internal','internal','internal','internal','internal','internal','confidential','confidential','restricted'])`;
const OPEN = `(array['queued','ready','running','blocked','awaiting_approval','verifying','completed','failed','cancelled'])`;

/**
 * Fills an organization. `n` picks everything, so two companies of one size have the same shape: who owns
 * what, who is on what, and which class each record has. Nothing depends on the clock but the due dates.
 */
export async function fillAccessCompany(su: pg.Client, org: string, size: AccessCompanySize) {
  const run = (text: string, values: unknown[] = []) => su.query(text, values);
  await run(
    `insert into identity.users (id,name,email,email_verified)
     select gen_random_uuid(),'Generated person '||n,'person-'||n||'-'||$1::text||'@example.invalid',true
       from generate_series(1,$2::int) n`,
    [org, size.people],
  );
  // Two administrators, then members. The last one has left.
  await run(
    `insert into org.memberships (organization_id,user_id,role,status,created_at)
     select $1::uuid,u.id,case when x.n<=2 then 'admin' else 'member' end,
            case when x.n=$2::int then 'disabled' else 'active' end, now()-interval '300 days'+x.n*interval '1 minute'
       from generate_series(1,$2::int) x(n)
       join identity.users u on u.email='person-'||x.n||'-'||$1::text||'@example.invalid'`,
    [org, size.people],
  );
  // Numbered once here, because every later statement picks people, clients and projects by number.
  await run(
    `create temp table person on commit drop as
     select m.id,row_number() over(order by m.created_at,m.id)::int-1 as n from org.memberships m where m.organization_id=$1`,
    [org],
  );
  const people = size.people + 1;
  const who = (expression: string) =>
    `(select id from person where n=mod(abs(${expression}),${people}))`;
  await run(
    `insert into org.teams (organization_id,name) select $1,'Generated team '||n from generate_series(1,$2::int) n`,
    [org, size.teams],
  );
  await run(
    `insert into org.team_memberships (organization_id,team_id,membership_id)
     select $1,t.id,p.id from (select id,row_number() over(order by name)::int n from org.teams where organization_id=$1) t
       join person p on mod(p.n,$2::int)=t.n-1`,
    [org, size.teams],
  );
  await run(
    `create temp table client on commit drop as select gen_random_uuid() id,n from generate_series(0,$1::int-1) n`,
    [size.clients],
  );
  await run(
    `insert into work.clients (organization_id,id,display_name,classification,owner_membership_id)
     select $1,c.id,'Generated client '||c.n,${CLASS}[1+mod(c.n,10)],
            case when mod(c.n,7)=3 then null else ${who('c.n*3')} end from client c`,
    [org],
  );
  await run(
    `insert into work.client_readers (organization_id,client_id,membership_id,granted_by_membership_id)
     select distinct $1::uuid,c.id,${who('c.n*5+k')},${who('0')} from client c,generate_series(1,2) k where mod(c.n,10)>=7`,
    [org],
  );
  await run(
    `create temp table project on commit drop as select gen_random_uuid() id,n from generate_series(0,$1::int-1) n`,
    [size.projects],
  );
  await run(
    `insert into work.projects (organization_id,id,client_id,name)
     select $1,p.id,case when mod(p.n,5)=4 then null else (select id from client where n=mod(p.n,$2::int)) end,
            'Generated project '||p.n from project p`,
    [org, size.clients],
  );
  await run(
    `create temp table unit on commit drop as select gen_random_uuid() id,n from generate_series(0,$1::int-1) n`,
    [size.work],
  );
  await run(
    `insert into work.work_units (organization_id,id,project_id,owner_membership_id,created_by_membership_id,title,objective,
       status,classification,due_at,created_at,updated_at)
     select $1,u.id,case when mod(u.n,6)=5 then null else (select id from project where n=mod(u.n*7,$2::int)) end,
       ${who('u.n')},${who('u.n+1')},'Generated work '||u.n,'Invented outcome for work '||u.n||'.',
       ${OPEN}[1+mod(u.n,9)],${CLASS}[1+mod(u.n/3,10)],
       case when mod(u.n,4)=0 then null else date_trunc('day',now())+(mod(u.n,60)-20)*interval '1 day' end,
       now()-u.n*interval '1 hour',now()-u.n*interval '30 minutes' from unit u`,
    [org, size.projects],
  );
  await run(
    `insert into work.work_assignments (organization_id,work_unit_id,membership_id)
     select distinct $1::uuid,u.id,${who('u.n*11+k*7')} from unit u,generate_series(1,2) k`,
    [org],
  );
  await run(
    `insert into work.work_dependencies (organization_id,prerequisite_id,dependent_id)
     select $1,a.id,b.id from unit a join unit b on b.n=a.n+3 where mod(a.n,2)=0`,
    [org],
  );
  await run(
    `insert into work.work_transitions (organization_id,work_unit_id,from_status,to_status,actor_membership_id,from_version)
     select $1,u.id,'queued','ready',${who('u.n')},k from unit u,generate_series(1,2) k`,
    [org],
  );
  await run(
    `insert into work.work_comments (organization_id,work_unit_id,author_membership_id,body)
     select $1,u.id,${who('u.n+k')},'Generated comment '||k from unit u,generate_series(1,2) k`,
    [org],
  );
  await run(
    `insert into work.approvals (organization_id,work_unit_id,tool_name,action,action_hash,target_ref,approver_membership_id,
       requested_by_membership_id,status,expires_at,decided_at)
     select $1,u.id,'work.review','{}'::jsonb,encode(sha256(convert_to(u.id::text,'UTF8')),'hex'),'work_unit:'||u.id,
       ${who('u.n/5')},${who('u.n+2')},case when mod(u.n,10)=0 then 'pending' else 'approved' end,
       now()+interval '7 days',case when mod(u.n,10)=0 then null else now() end from unit u where mod(u.n,5)=0`,
    [org],
  );
  await run(
    `create temp table file on commit drop as select gen_random_uuid() id,n from unit where mod(n,3)=0`,
  );
  // A person's own upload, which is the only kind of file with nothing more to prove.
  await run(`select set_config('app.actor_type','user',true)`);
  await run(
    `insert into work.artifacts (organization_id,id,name,object_key,sha256,mime_type,size_bytes,classification,created_by_membership_id)
     select $1::uuid,f.id,'generated-'||f.n||'.txt',$1::uuid::text||'/artifacts/'||f.id,encode(sha256(convert_to(f.id::text,'UTF8')),'hex'),
       'text/plain',100,${CLASS}[1+mod(f.n/3,10)],${who('f.n')} from file f`,
    [org],
  );
  await run(
    `insert into work.work_artifacts (organization_id,work_unit_id,artifact_id)
     select $1,u.id,f.id from file f join unit u on u.n=f.n`,
    [org],
  );
  await run(`select set_config('app.actor_type','',true)`);
  // Everybody has an inbox, and the first few people have a full one.
  await run(
    `insert into platform.notifications (organization_id,recipient_membership_id,kind,target_ref,read_at)
     select $1,case when mod(u.n,2)=0 then ${who('mod(u.n/2,4)')} else ${who('u.n')} end,'work.assigned','work_unit:'||u.id,
       case when mod(u.n,3)=0 then now() end from unit u`,
    [org],
  );
  await run(
    `insert into platform.notifications (organization_id,recipient_membership_id,kind,target_ref)
     select organization_id,approver_membership_id,'approval.requested','approval:'||id from work.approvals
      where organization_id=$1 and status='pending'`,
    [org],
  );
  await run(`set local session_replication_role=replica`);
  await run(
    `create temp table source on commit drop as select gen_random_uuid() id,n from generate_series(0,$1::int-1) n`,
    [size.sources],
  );
  await run(
    `insert into knowledge.sources (organization_id,id,kind,classification,owner_membership_id)
     select $1,s.id,'upload',${CLASS}[1+mod(s.n,10)],${who('s.n')} from source s`,
    [org],
  );
  await run(
    `insert into knowledge.source_grants (organization_id,source_id,principal_kind,membership_id,team_id)
     select $1::uuid,s.id,case mod(s.n,3) when 0 then 'organization' when 1 then 'team' else 'membership' end,
       case when mod(s.n,3)=2 then ${who('s.n')} end,
       case when mod(s.n,3)=1 then (select id from org.teams where organization_id=$1 order by name limit 1) end from source s`,
    [org],
  );
  await run(
    `insert into knowledge.edges (organization_id,from_type,from_id,relation,to_type,to_id,origin,created_by_membership_id)
     select $1::uuid,'knowledge_source',s.id,'documents','client',c.id,'person',${who('0')} from source s
       join client c on c.n=mod(s.n,$2::int)
     union all select $1::uuid,'membership',${who('c.n+1')},'account_lead_for','client',c.id,'person',${who('0')} from client c`,
    [org, size.clients],
  );
  await run(
    `insert into knowledge.facts (organization_id,subject_ref,predicate,claim,origin,classification,proposed_by_membership_id,trust_state)
     select $1::uuid,case mod(g.n,5) when 0 then 'client:'||(select id from client where n=mod(g.n,$3::int))
         when 1 then 'project:'||(select id from project where n=mod(g.n*3,$4::int))
         when 2 then 'work_unit:'||(select id from unit where n=mod(g.n*13,$5::int))
         when 3 then 'knowledge_source:'||(select id from source where n=mod(g.n,$6::int))
         else 'membership:'||${who('g.n')} end,
       'generated.fact',to_jsonb('Generated claim '||g.n),'person',${CLASS}[1+mod(g.n,10)],${who('g.n')},
       case when mod(g.n,4)=0 then 'verified' else 'proposed' end from generate_series(0,$2::int-1) g(n)`,
    [org, size.facts, size.clients, size.projects, size.work, size.sources],
  );
  await run(`set local session_replication_role=origin`);
  // So one transaction can fill two companies.
  await run('drop table person,client,project,unit,file,source');
}

/** A company with an owner, two administrators, members and one person who has left. */
export async function seedAccessCompany(
  database: AppDatabase,
  name: string,
  size: AccessCompanySize,
): Promise<{ organizationId: string; ownerUserId: string }> {
  const su = new pg.Client({ connectionString: urls.superuser() });
  await su.connect();
  try {
    const ownerUserId = randomUUID();
    await su.query('insert into identity.users (id,name,email) values ($1,$2,$3)', [
      ownerUserId,
      'Generated owner',
      `owner-${ownerUserId}@example.invalid`,
    ]);
    const { organizationId } = await createOrganization(database, {
      userId: ownerUserId,
      name,
      commercialMode: 'sovereign',
    });
    // The founder comes first when people are numbered.
    await inFixtureTenant(su, organizationId, async () => {
      await su.query(
        `update org.memberships set created_at=now()-interval '400 days' where organization_id=$1`,
        [organizationId],
      );
      await fillAccessCompany(su, organizationId, size);
    });
    await su.query('analyze');
    return { organizationId, ownerUserId };
  } finally {
    await su.end();
  }
}

/** The person numbered `n` in a generated company: 0 founded it, 1 and 2 administer it, the last one left. */
export async function accessPerson(database: AppDatabase, organizationId: string, n: number) {
  const su = new pg.Client({ connectionString: urls.superuser() });
  await su.connect();
  try {
    const { rows } = await su.query<{ user_id: string }>(
      'select user_id from org.memberships where organization_id=$1 order by created_at,id offset $2 limit 1',
      [organizationId, n],
    );
    if (!rows[0]) throw new Error('TEST_PERSON_MISSING');
    return await resolveTenantContext(database, rows[0].user_id, organizationId);
  } finally {
    await su.end();
  }
}
