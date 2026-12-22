import type { ReactNode } from 'react';

function inlineText(text: string): ReactNode[] {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

export default function ArticleBody({ content }: { content: string }) {
  const blocks = content.split(/\r?\n\s*\r?\n/).filter((block) => block.trim());
  return (
    <div className="space-y-5 wrap-break-word text-base leading-8 text-slate-700">
      {blocks.map((block, index) => {
        if (/^#{1,3}\s/.test(block)) {
          return <h2 key={index} className="pt-2 text-xl font-bold leading-snug text-slate-950 sm:text-2xl">{inlineText(block.replace(/^#{1,3}\s+/, ''))}</h2>;
        }
        if (block.startsWith('> ')) {
          return <blockquote key={index} className="whitespace-pre-line rounded-r-xl border-l-4 border-blue-700 bg-blue-50 px-5 py-4 italic text-blue-950">{inlineText(block.replace(/^>\s?/gm, ''))}</blockquote>;
        }
        const lines = block.split(/\r?\n/);
        const numbered = lines.every((line) => /^\d+\.\s+/.test(line));
        if (numbered || lines.every((line) => /^-\s+/.test(line))) {
          const List = numbered ? 'ol' : 'ul';
          return (
            <List key={index} className={numbered ? 'list-decimal pl-6' : 'list-disc pl-6'}>
              {lines.map((line, lineIndex) => <li key={lineIndex}>{inlineText(line.replace(/^(?:\d+\.|-)\s+/, ''))}</li>)}
            </List>
          );
        }
        return <p key={index} className="whitespace-pre-line">{inlineText(block)}</p>;
      })}
    </div>
  );
}
