export interface TocEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

export type ParsedBlock =
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; id: string; text: string }
  | { type: 'blockquote'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'paragraph'; text: string };

export function parseEditorialContent(raw: string): {
  blocks: ParsedBlock[];
  toc: TocEntry[];
} {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: ParsedBlock[] = [];
  const toc: TocEntry[] = [];
  let listBuffer: string[] = [];
  let headingCount = 0;

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push({ type: 'list', items: listBuffer });
      listBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith('### ')) {
      flushList();
      headingCount += 1;
      const text = line.slice(4).trim();
      const id = `sec-${headingCount}`;
      toc.push({ id, text, level: 3 });
      blocks.push({ type: 'h3', id, text });
    } else if (line.startsWith('## ')) {
      flushList();
      headingCount += 1;
      const text = line.slice(3).trim();
      const id = `sec-${headingCount}`;
      toc.push({ id, text, level: 2 });
      blocks.push({ type: 'h2', id, text });
    } else if (line.startsWith('> ')) {
      flushList();
      blocks.push({ type: 'blockquote', text: line.slice(2).trim() });
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      listBuffer.push(line.slice(2).trim());
    } else {
      flushList();
      blocks.push({ type: 'paragraph', text: line });
    }
  }

  flushList();
  return { blocks, toc };
}
