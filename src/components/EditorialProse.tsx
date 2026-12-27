import { parseEditorialContent, type ParsedBlock } from '../lib/markdown';

interface EditorialProseProps {
  content: string;
  fontSize?: number;
}

export function EditorialProse({ content, fontSize = 19 }: EditorialProseProps) {
  const { blocks } = parseEditorialContent(content);

  return (
    <div
      className="article-prose font-editorial text-[#23262F] dark:text-[#DDD9D0]"
      style={{ fontSize: `${fontSize}px` }}
    >
      {blocks.map((block: ParsedBlock, idx: number) => {
        if (block.type === 'h2') {
          return (
            <h2 key={block.id} id={block.id} className="text-[#1A1F2C] dark:text-[#F4F1EA]">
              {block.text}
            </h2>
          );
        }
        if (block.type === 'h3') {
          return (
            <h3 key={block.id} id={block.id} className="text-[#1A1F2C] dark:text-[#F4F1EA]">
              {block.text}
            </h3>
          );
        }
        if (block.type === 'blockquote') {
          return (
            <blockquote key={`q-${idx}`} className="font-editorial font-medium text-[#1A1F2C] dark:text-[#F4F1EA]">
              «{block.text}»
            </blockquote>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={`l-${idx}`} className="space-y-1.5">
              {block.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          );
        }
        return <p key={`p-${idx}`}>{block.text}</p>;
      })}
    </div>
  );
}
