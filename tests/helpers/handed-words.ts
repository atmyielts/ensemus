// A client component says its words only where a page hands them to it (ADR-075), and stays in English where nobody
// does. This follows each page's imports, so a test can find a page that forgot.
import { posix } from 'node:path';
import ts from 'typescript';
import { webSources } from './visible-words';

export type Unhanded = { page: string; area: string; through: string[] };

type Module = { imports: string[]; asks: string[]; hands: string[] };

/** The public website has its own words, and a missing page and a failed one are drawn outside any page. */
const PAGE = /\/app\/(?!\(marketing\)|help\/).*page\.tsx$/;

function modules(repoRoot: string): Map<string, Module> {
  const sources = new Map(webSources(repoRoot).map(({ file, source }) => [file, source]));
  const found = new Map<string, Module>();
  for (const [file, source] of sources) {
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const module: Module = { imports: [], asks: [], hands: [] };
    const visit = (node: ts.Node): void => {
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier) &&
        !(ts.isImportDeclaration(node) && node.importClause?.isTypeOnly)
      ) {
        const to = node.moduleSpecifier.text;
        const path = to.startsWith('@/')
          ? `apps/web/src/${to.slice(2)}`
          : to.startsWith('.')
            ? posix.normalize(posix.join(posix.dirname(file), to))
            : null;
        const real = ['.ts', '.tsx', '/index.ts', '/index.tsx', ''].find((end) =>
          sources.has(`${path}${end}`),
        );
        if (path && real !== undefined) module.imports.push(path + real);
      }
      if (
        ts.isCallExpression(node) &&
        node.expression.getText(tree) === 'useText' &&
        node.arguments[0] &&
        ts.isStringLiteralLike(node.arguments[0])
      )
        module.asks.push(node.arguments[0].text);
      if (ts.isJsxAttribute(node) && node.name.getText(tree) === 'areas' && node.initializer) {
        const list = (inside: ts.Node): void => {
          if (ts.isStringLiteralLike(inside)) module.hands.push(inside.text);
          ts.forEachChild(inside, list);
        };
        list(node.initializer);
      }
      ts.forEachChild(node, visit);
    };
    visit(tree);
    found.set(file, module);
  }
  return found;
}

/** Each page that draws a client component without handing over, or having around it, the words it says. */
export function unhandedAreas(repoRoot: string): Unhanded[] {
  const all = modules(repoRoot);
  const reach = (start: string) => {
    const seen = new Set<string>();
    const waiting = [start];
    while (waiting.length > 0) {
      const file = waiting.pop()!;
      if (seen.has(file)) continue;
      seen.add(file);
      waiting.push(...(all.get(file)?.imports ?? []));
    }
    return [...seen];
  };
  return [...all.keys()]
    .filter((file) => PAGE.test(`/${file}`))
    .flatMap((page) => {
      const drawn = reach(page);
      const handed = new Set(drawn.flatMap((file) => all.get(file)!.hands));
      for (let at = posix.dirname(page); at.startsWith('apps/web/src/app'); at = posix.dirname(at))
        for (const file of reach(`${at}/layout.tsx`))
          for (const area of all.get(file)?.hands ?? []) handed.add(area);
      const asked = new Map<string, string[]>();
      for (const file of drawn)
        for (const area of all.get(file)!.asks)
          asked.set(area, [...(asked.get(area) ?? []), file.replace('apps/web/src/', '')]);
      return [...asked]
        .filter(([area]) => !handed.has(area))
        .map(([area, through]) => ({ page, area, through }));
    });
}
