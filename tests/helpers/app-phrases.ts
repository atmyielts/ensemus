// Reads every phrase the signed-in app asks for out of its source (ADR-075), so a test can hold the dictionaries to
// it. Static on purpose: a phrase chosen at run time has to be marked with phrase() or phrases() to be found.
import { posix } from 'node:path';
import ts from 'typescript';
import { webSources } from './visible-words';

export type Asked = {
  /** The dictionary key: the English, with its context in front when it has one. */
  key: string;
  file: string;
  line: number;
  /** The names of the values given with it, or null when they cannot be read from the source. */
  values: readonly string[] | null;
  /** Follows a count, so Russian needs three forms of it. */
  counted: boolean;
};

/** Uses the same words for something else: the public website has its own dictionary and test. */
const ELSEWHERE = /\/(?:\(marketing\)|marketing|words)\/|\/app\/(?:error|global-error)\.tsx$/;
const ASKS =
  /\b(?:getText|useText|titled|phrases?|Text)\b[^;]*from '[^']*(?:server\/language|lib\/text|\.\/language|\.\/text|components\/words|\.\/words)'/;
/** Beside words in a marked list, and never words themselves. */
const NOT_WORDS = new Set([
  'value',
  'href',
  'icon',
  'kind',
  'status',
  'tone',
  'id',
  'key',
  'path',
  'name',
]);

const isText = (node: ts.Node): node is ts.StringLiteralLike => ts.isStringLiteralLike(node);
const bare = (node: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isNonNullExpression(node)
    ? bare(node.expression)
    : node;

/** The literal a value can be, through "a ? b : c" and "a ?? b". */
function literals(given: ts.Expression): ts.StringLiteralLike[] {
  const node = bare(given);
  if (isText(node)) return [node];
  if (ts.isConditionalExpression(node))
    return [...literals(node.whenTrue), ...literals(node.whenFalse)];
  if (
    ts.isBinaryExpression(node) &&
    [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(
      node.operatorToken.kind,
    )
  )
    return [...literals(node.left), ...literals(node.right)];
  return [];
}

/** A marked list holds codes too. A phrase has a space in it or starts like a label. */
const isPhrase = (text: string) =>
  /\p{L}/u.test(text) &&
  (/\s/.test(text.trim()) || /^\p{Lu}/u.test(text)) &&
  !/^[A-Z0-9_]+$/.test(text);

export function phrasesIn(file: string, source: string): { asked: Asked[]; areas: string[] } {
  if (ELSEWHERE.test(`/${file}`) || !ASKS.test(source)) return { asked: [], areas: [] };
  const tree = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const asked: Asked[] = [];
  const areas = new Set<string>();
  const add = (
    node: ts.StringLiteralLike,
    values: readonly string[] | null,
    counted = false,
    context?: string,
  ) => {
    if (node.text)
      asked.push({
        key: context ? `${context}:${node.text}` : node.text,
        file,
        line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1,
        values,
        counted,
      });
  };
  const names = (node: ts.Expression | undefined): readonly string[] | null => {
    if (!node || node.getText(tree) === 'undefined') return [];
    if (!ts.isObjectLiteralExpression(node)) return null;
    if (node.properties.some((each) => !each.name)) return null;
    return node.properties.map((each) => each.name!.getText(tree).replace(/^['"]|['"]$/g, ''));
  };
  const marked = (node: ts.Node) => {
    if (isText(node) && isPhrase(node.text)) add(node, null);
    if (ts.isPropertyAssignment(node)) {
      if (!NOT_WORDS.has(node.name.getText(tree))) marked(node.initializer);
      return;
    }
    ts.forEachChild(node, marked);
  };
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const called = bare(node.expression).getText(tree);
      const [first, second, third, fourth] = node.arguments;
      if (called === 't' || called === 'await getText()') {
        const context = third && isText(third) ? third.text : undefined;
        for (const each of first ? literals(first) : []) add(each, names(second), false, context);
      } else if (called === 't.parts') {
        for (const each of first ? literals(first) : []) add(each, names(second));
      } else if (called === 't.count') {
        const given = names(fourth);
        for (const each of third ? literals(third) : [])
          add(each, given && ['count', ...given], true);
      } else if (called === 'titled' || called === 'phrase') {
        for (const each of first ? literals(first) : []) add(each, called === 'titled' ? [] : null);
      } else if (called === 'phrases' && first) {
        // A flat list of labels has no codes among its values, so a short word in it is a phrase too: "is".
        const labels = ts.isObjectLiteralExpression(first)
          ? first.properties.map((each) =>
              ts.isPropertyAssignment(each) ? each.initializer : each,
            )
          : [];
        const flat = labels.length > 0 && labels.every((each) => isText(each as ts.Expression));
        if (flat && labels.some((each) => isPhrase((each as ts.StringLiteral).text)))
          for (const each of labels) add(each as ts.StringLiteral, null);
        else marked(first);
      } else if (called === 'useText' && first && isText(first)) areas.add(first.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return { asked, areas: [...areas] };
}

/** Every source of the web app that asks for words, with what it asks for. */
export const appPhrases = (repoRoot: string) =>
  webSources(repoRoot)
    .map(({ file, source }) => ({ file, source, ...phrasesIn(file, source) }))
    .filter(({ asked, areas }) => asked.length > 0 || areas.length > 0);

/** Words a client component says through a helper it hands `t` to, by area. They belong to the area too. */
const THROUGH_A_HELPER: Readonly<Record<string, readonly string[]>> = {
  shell: ['lib/live-news.ts', 'components/navigation-model.ts'],
  security: ['components/security/code-fields.tsx'],
  workflow: ['lib/process-studio-present.ts', 'components/studio/workflow-overview.tsx'],
};

/** What each client area has to be handed: everything its components say. */
export function clientNeeds(repoRoot: string): Record<string, string[]> {
  const all = appPhrases(repoRoot);
  const needs: Record<string, Set<string>> = {};
  for (const { file, asked, areas } of all) {
    const helped = Object.keys(THROUGH_A_HELPER).filter((area) =>
      THROUGH_A_HELPER[area]?.some((helper) => file.endsWith(`apps/web/src/${helper}`)),
    );
    for (const area of [...areas, ...helped])
      for (const { key } of asked) (needs[area] ??= new Set()).add(key);
  }
  return Object.fromEntries(Object.entries(needs).map(([area, keys]) => [area, [...keys].sort()]));
}

/** Every module of the web app the browser loads: the client components, and whatever they import for real. */
export function browserModules(repoRoot: string): string[] {
  const sources = new Map(webSources(repoRoot).map(({ file, source }) => [file, source]));
  const near = (from: string, to: string) => {
    if (to.startsWith('@/')) return `apps/web/src/${to.slice(2)}`;
    if (!to.startsWith('.')) return null;
    return posix.normalize(posix.join(posix.dirname(from), to));
  };
  const begins = (source: string, directive: string) =>
    new RegExp(`^(?:\\s|//[^\\n]*\\n|/\\*[\\s\\S]*?\\*/)*['"]${directive}['"]`).test(source);
  const seen = new Set<string>();
  const waiting = [...sources].filter(([, s]) => begins(s, 'use client')).map(([file]) => file);
  while (waiting.length > 0) {
    const file = waiting.pop()!;
    const source = sources.get(file);
    if (source === undefined || seen.has(file) || begins(source, 'use server')) continue;
    seen.add(file);
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false);
    for (const node of tree.statements) {
      if (!ts.isImportDeclaration(node) && !ts.isExportDeclaration(node)) continue;
      if (ts.isImportDeclaration(node) ? node.importClause?.isTypeOnly : node.isTypeOnly) continue;
      const names =
        ts.isImportDeclaration(node) && node.importClause?.namedBindings
          ? node.importClause.namedBindings
          : undefined;
      if (
        names &&
        ts.isNamedImports(names) &&
        !(ts.isImportDeclaration(node) && node.importClause?.name) &&
        names.elements.every((each) => each.isTypeOnly)
      )
        continue;
      const to =
        node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)
          ? near(file, node.moduleSpecifier.text)
          : null;
      if (to)
        for (const end of ['.ts', '.tsx', '/index.ts', '/index.tsx', ''])
          if (sources.has(to + end)) waiting.push(to + end);
    }
  }
  return [...seen].sort();
}
