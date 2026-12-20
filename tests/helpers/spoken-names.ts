// Controls that have a spoken name of their own as well as words on them (WCAG 2.5.3). Someone who speaks to their
// computer says what they see, so the name has to hold the words shown, in every language. This finds the pairs that
// do in English; tests/unit/app-words.test.ts then holds each translation to the same.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

type Phrase = { text: string; context?: string };
export type SpokenName = { where: string; spoken: Phrase; shown: Phrase };

const CONTROLS = /^(?:summary|button|a|Link|Button|SubmitButton)$/;
const NAMES = /^(?:aria-label|label)$/;

/** Letters and digits only, since punctuation and what is filled in are not part of the comparison. */
export const spokenForm = (words: string) =>
  words
    .toLowerCase()
    .replace(/\{\w+\}/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

function asked(node: ts.Node): Phrase[] {
  const found: Phrase[] = [];
  const visit = (each: ts.Node) => {
    if (ts.isCallExpression(each) && ts.isIdentifier(each.expression)) {
      const [text, , context] = each.arguments;
      if (each.expression.text === 't' && text && ts.isStringLiteralLike(text))
        found.push({
          text: text.text,
          ...(context && ts.isStringLiteralLike(context) && { context: context.text }),
        });
    }
    each.forEachChild(visit);
  };
  visit(node);
  return found;
}

export function spokenNamesIn(source: string, where: string): SpokenName[] {
  const tree = ts.createSourceFile(
    'a.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const found: SpokenName[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxElement(node) && CONTROLS.test(node.openingElement.tagName.getText(tree))) {
      const names = node.openingElement.attributes.properties.flatMap((each) =>
        ts.isJsxAttribute(each) && NAMES.test(each.name.getText(tree)) && each.initializer
          ? asked(each.initializer)
          : [],
      );
      for (const spoken of names)
        for (const shown of node.children.flatMap(asked))
          if (spokenForm(spoken.text).includes(spokenForm(shown.text)))
            found.push({ where, spoken, shown });
    }
    node.forEachChild(visit);
  };
  visit(tree);
  return found;
}

export function spokenNames(repoRoot: string): SpokenName[] {
  const root = join(repoRoot, 'apps/web/src');
  return readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((path) => path.endsWith('.tsx'))
    .flatMap((path) =>
      spokenNamesIn(readFileSync(join(root, path), 'utf8'), path.replaceAll('\\', '/')),
    );
}
