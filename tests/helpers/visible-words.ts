// Reads the web app's own source for the words a person can see, so a test can hold them to plain
// language (UX-11). It finds text between tags, sentences in strings, and codes drawn on the page. It
// reads syntax, not pixels: a value that arrives at run time is only seen by the name it has here.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import ts from 'typescript';

export type VisibleWords = { file: string; line: number; kind: 'text' | 'value'; text: string };

/** Attributes nobody reads, so a class or an address is not mistaken for a sentence. */
const UNSEEN_ATTRIBUTE =
  /^(?:className|href|src|id|key|name|type|value|htmlFor|role|rel|target|method|action|accept|pattern|autoComplete|d|viewBox|data-.*|aria-(?:labelledby|describedby|controls|current|live))$/;

const MODULE_WORDS = /^(?:use client|use server|server-only)$/;

export function visibleWords(file: string, source: string): VisibleWords[] {
  const tree = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const found: VisibleWords[] = [];
  const add = (node: ts.Node, kind: VisibleWords['kind'], text: string) => {
    const words = text.replaceAll(/\s+/g, ' ').trim();
    if (!words) return;
    const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;
    found.push({ file, line, kind, text: words });
  };
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    if (ts.isJsxAttribute(node) && UNSEEN_ATTRIBUTE.test(node.name.getText(tree))) return;
    if (ts.isJsxText(node)) add(node, 'text', node.text);
    else if (ts.isTemplateExpression(node))
      add(
        node,
        'text',
        [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(' … '),
      );
    else if (ts.isStringLiteralLike(node)) {
      // A single word in code is a key, a status or a class. A sentence is something to read.
      const drawn = ts.isJsxAttribute(node.parent) || ts.isJsxExpression(node.parent);
      if (!MODULE_WORDS.test(node.text) && (drawn || /\s/.test(node.text)))
        add(node, 'text', node.text);
    } else if (
      ts.isJsxExpression(node) &&
      node.expression &&
      (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent))
    )
      drawnValues(node.expression).forEach((value) => add(value, 'value', value.getText(tree)));
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

/** The plain values an expression between tags can put on the page, through `?:`, `&&`, `??` and `||`. */
function drawnValues(node: ts.Expression): ts.Expression[] {
  if (ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node))
    return drawnValues(node.expression);
  if (ts.isConditionalExpression(node))
    return [...drawnValues(node.whenTrue), ...drawnValues(node.whenFalse)];
  if (ts.isBinaryExpression(node)) {
    const operator = node.operatorToken.kind;
    if (operator === ts.SyntaxKind.AmpersandAmpersandToken) return drawnValues(node.right);
    if (
      operator === ts.SyntaxKind.QuestionQuestionToken ||
      operator === ts.SyntaxKind.BarBarToken ||
      operator === ts.SyntaxKind.PlusToken
    )
      return [...drawnValues(node.left), ...drawnValues(node.right)];
  }
  if (ts.isTemplateExpression(node))
    return node.templateSpans.flatMap((span) => drawnValues(span.expression));
  if (ts.isPropertyAccessExpression(node) || ts.isIdentifier(node)) return [node];
  return [];
}

/** Every page, component and message module, without the guides, which have their own checks. */
export function webSources(root: string): { file: string; source: string }[] {
  const start = join(root, 'apps/web/src');
  return readdirSync(start, { recursive: true, encoding: 'utf8' })
    .filter((path) => /\.tsx?$/.test(path) && !/^(?:generated|app[\\/]api)[\\/]/.test(path))
    .map((path) => {
      const full = join(start, path);
      return {
        file: relative(root, full).split(sep).join('/'),
        source: readFileSync(full, 'utf8'),
      };
    });
}
