// A guide's blocks for the website's docs reader. Like GuideBlocks, everything becomes React elements and
// text nodes, so no guide can put markup in the page, and every link goes through one function that only
// allows another guide or a heading on this page. Relative imports, so that a unit test can load this.
import Link from 'next/link';
import type { GuideBlock, GuideInline } from '../../generated/guides';
import { headingsOf, type GuideHeading } from '../../lib/guides';
import { docsHrefOf } from '../../lib/marketing/docs';

function Inline({ parts }: { parts: readonly GuideInline[] }) {
  return parts.map((part, index) => {
    switch (part.t) {
      case 'link':
        return (
          <Link key={index} href={docsHrefOf(part.href)}>
            {part.v}
          </Link>
        );
      case 'code':
        return <code key={index}>{part.v}</code>;
      case 'strong':
        return <strong key={index}>{part.v}</strong>;
      case 'text':
        return part.v;
    }
  });
}

function Block({ block, heading }: { block: GuideBlock; heading: GuideHeading | undefined }) {
  switch (block.b) {
    case 'h': {
      const Tag = heading?.level === 3 ? 'h3' : 'h2';
      return (
        <Tag id={heading?.id}>
          <Inline parts={block.inline} />
        </Tag>
      );
    }
    case 'p':
      return (
        <p>
          <Inline parts={block.inline} />
        </p>
      );
    case 'quote':
      return (
        <aside className="mk-doc-callout">
          <Inline parts={block.inline} />
        </aside>
      );
    case 'ul':
    case 'ol': {
      const List = block.b;
      return (
        <List>
          {block.items.map((item, index) => (
            <li key={index}>
              <Inline parts={item} />
            </li>
          ))}
        </List>
      );
    }
    case 'code':
      return (
        <pre>
          <code>{block.text}</code>
        </pre>
      );
    case 'table':
      return (
        <div className="mk-doc-table" role="region" aria-label="Table" tabIndex={0}>
          <table>
            <thead>
              <tr>
                {block.head.map((cell, index) => (
                  <th key={index} scope="col">
                    <Inline parts={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, index) => (
                    <td key={index}>
                      <Inline parts={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function DocBlocks({ blocks }: { blocks: readonly GuideBlock[] }) {
  const headings = headingsOf(blocks);
  return (
    <div className="mk-doc-body">
      {blocks.map((block, index) => (
        <Block key={index} block={block} heading={headings[index]} />
      ))}
    </div>
  );
}
