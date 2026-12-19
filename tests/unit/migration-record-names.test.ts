// In PL/pgSQL, a table alias that has the name of one of the function's record variables is read as the
// variable. Until the variable holds a row, the statement stops with "record is not assigned yet", and only
// when it runs: creating the function says nothing (0920).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { repoRoot } from '../helpers/stack';

const DIRECTORY = join(repoRoot, 'packages', 'database', 'migrations');
const FUNCTION =
  /CREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+([\w.]+)\s*\(([^)]*)\)[^$]*?AS\s+\$(\w*)\$([\s\S]*?)\$\3\$/gi;

/** The names a function body uses both as a record variable and as a table alias. */
function reused(body: string): string[] {
  const declared = /\bDECLARE\b([\s\S]*?)\bBEGIN\b([\s\S]*)/i.exec(body);
  if (!declared) return [];
  const [, variables = '', statements = ''] = declared;
  return [...variables.matchAll(/(?:^|;)\s*(\w+)\s+(?:record\b|[\w.]+%rowtype)/gim)]
    .map(([, name = '']) => name)
    .filter((name) =>
      new RegExp(`\\b(?:FROM|JOIN|UPDATE)\\s+\\w+\\.\\w+\\s+(?:AS\\s+)?${name}\\b`, 'i').test(
        statements,
      ),
    );
}

describe('the functions the migrations leave in place', () => {
  it('finds the mistake where it was made', () => {
    expect(
      reused('DECLARE d record;BEGIN SELECT d.* INTO d FROM knowledge.documents d; END'),
    ).toEqual(['d']);
    expect(
      reused('DECLARE doc record;BEGIN SELECT d.* INTO doc FROM knowledge.documents d; END'),
    ).toEqual([]);
  });

  it('never name a table alias after a record variable', () => {
    const latest = new Map<string, string>();
    for (const file of readdirSync(DIRECTORY)
      .filter((name) => name.endsWith('.sql'))
      .sort()) {
      const sql = readFileSync(join(DIRECTORY, file), 'utf8');
      for (const [, name = '', parameters = '', , body = ''] of sql.matchAll(FUNCTION)) {
        latest.set(`${name}(${parameters.replace(/\s+/g, ' ').trim()})`, body);
      }
    }
    expect(latest.size).toBeGreaterThan(500);
    const found = [...latest].flatMap(([name, body]) =>
      reused(body).map((variable) => `${name}: ${variable}`),
    );
    expect(found).toEqual([]);
  });
});
