// Finds the words a page would say in English whatever language was chosen (ADR-075): text between tags, labels and
// sentences that nothing asks the dictionary for. It reads syntax, like visible-words.ts, so words that arrive at
// run time are not seen here.
import ts from 'typescript';
import { webSources } from './visible-words';

/**
 * Not the app: the public website and the guides have their own words, the interface kit has none of its own, and the
 * words themselves are kept in lib/words, lib/i18n and, keyed by code, in lib/messages.
 */
const ELSEWHERE =
  /\/(?:\(marketing\)|marketing|help|words)\/|\/components\/ui\/|\/lib\/(?:i18n|messages|guides|text|moment-words)\.ts$|\/alerts-sw\.js\/|\.test\.tsx?$/;

/** Attributes people read or hear. Any other attribute is for the browser. */
const SAID =
  /^(?:label|title|alt|placeholder|description|summary|heading|caption|lede|consequence|working|children|empty|hint|detail|aria-label|aria-description|aria-roledescription|aria-valuetext|\w+(?:Label|Title|Text|Hint|Summary|Description))$/;

/** Calls that ask for words, or that mark words for a later ask. */
const ASKS = new Set(['t', 't.parts', 't.count', 'titled', 'phrase', 'phrases', 'say']);
/** Calls whose words only people running the service read, or nobody. */
const NOT_SHOWN =
  /(?:^|\.)(?:log|error|warn|info|debug|includes|startsWith|endsWith|split|replaceAll|replace|join|querySelector|closest|matches|setAttribute|cookie|append|RegExp|describe|safeParse|cn|clsx|cva|get|has|set)$/;

const bare = (node: ts.Node): ts.Node =>
  ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)
    ? bare(node.expression)
    : node;

/** A sentence, or the start of one. A class list, an address and a code are not. */
const reads = (text: string) =>
  /\p{L}{2}/u.test(text) &&
  /\s/.test(text.trim()) &&
  /^[“"‘(]?\p{Lu}/u.test(text.trim()) &&
  !/^[A-Z0-9_ ]+$/.test(text);

export type English = { file: string; line: number; text: string };

export function plainEnglishIn(file: string, source: string): English[] {
  if (ELSEWHERE.test(`/${file}`)) return [];
  const tree = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const found: English[] = [];
  const add = (node: ts.Node, text: string) =>
    found.push({
      file,
      line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1,
      text: text.replaceAll(/\s+/g, ' ').trim(),
    });
  const visit = (node: ts.Node, drawn: boolean): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    if (ts.isTypeNode(node)) return;
    if (ts.isThrowStatement(node)) return;
    if (ts.isNewExpression(node) && /Error$/.test(node.expression.getText(tree))) return;
    if (ts.isCallExpression(node)) {
      const called = bare(node.expression).getText(tree);
      if (ASKS.has(called) || called === 'await getText()') {
        // What is filled into a phrase can hold words of its own.
        for (const each of node.arguments)
          if (ts.isObjectLiteralExpression(each) && !/^phrases?$/.test(called)) visit(each, false);
        return;
      }
      if (NOT_SHOWN.test(called)) {
        node.arguments.forEach((each) => {
          if (!ts.isStringLiteralLike(each) && !ts.isTemplateExpression(each)) visit(each, false);
        });
        return;
      }
    }
    if (ts.isJsxAttribute(node)) {
      const said = SAID.test(node.name.getText(tree));
      if (node.initializer && (said || !ts.isStringLiteral(node.initializer)))
        visit(node.initializer, said);
      return;
    }
    if (ts.isJsxExpression(node)) {
      const between = ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent);
      if (node.expression) visit(node.expression, drawn || between);
      return;
    }
    if (ts.isJsxElement(node)) {
      // A name written in its own language, and a key or a code on the page, are said as they are.
      const tag = node.openingElement.tagName.getText(tree);
      if (tag === 'kbd' || tag === 'code' || tag === 'script') return;
    }
    if (ts.isJsxText(node)) {
      if (/\p{L}{2}/u.test(node.text.replaceAll(/&\w+;/g, ''))) add(node, node.text);
      return;
    }
    if (ts.isStringLiteralLike(node)) {
      if (
        drawn ? /\p{L}{2}/u.test(node.text) && !/^[a-z0-9_-]+$/.test(node.text) : reads(node.text)
      )
        add(node, node.text);
      return;
    }
    if (ts.isTemplateExpression(node)) {
      const pieces = [node.head.text, ...node.templateSpans.map((span) => span.literal.text)];
      const whole = pieces.join(' … ');
      if (drawn ? pieces.some((piece) => /\p{L}{2}/u.test(piece)) : reads(whole)) add(node, whole);
      node.templateSpans.forEach((span) => visit(span.expression, false));
      return;
    }
    if (ts.isConditionalExpression(node)) {
      visit(node.condition, false);
      visit(node.whenTrue, drawn);
      visit(node.whenFalse, drawn);
      return;
    }
    if (ts.isBinaryExpression(node)) {
      // Comparing with a word does not say it.
      if (/^[!=]==?$/.test(node.operatorToken.getText(tree))) {
        for (const each of [node.left, node.right])
          if (!ts.isStringLiteralLike(each)) visit(each, false);
        return;
      }
      const passes = [
        ts.SyntaxKind.QuestionQuestionToken,
        ts.SyntaxKind.BarBarToken,
        ts.SyntaxKind.PlusToken,
      ].includes(node.operatorToken.kind);
      visit(node.left, drawn && passes);
      const last = node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken;
      visit(node.right, drawn && (passes || last));
      return;
    }
    const still = drawn && (ts.isParenthesizedExpression(node) || ts.isAsExpression(node));
    ts.forEachChild(node, (child) => visit(child, still));
  };
  visit(tree, false);
  return found;
}

/** Every source of the web app, with the English it would say in any language. */
export const plainEnglish = (repoRoot: string): English[] =>
  webSources(repoRoot).flatMap(({ file, source }) => plainEnglishIn(file, source));
