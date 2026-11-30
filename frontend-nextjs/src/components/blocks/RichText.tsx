import React from 'react';
import ReactMarkdown from 'react-markdown';
import { RichTextBlock } from '@/src/types/strapi';
import { headingId } from '@/src/lib/format';
import { MarkdownImage } from './MarkdownImage';

/** Texto corrido de um título, para gerar a âncora que o índice do tutorial aponta. */
function textOf(children: React.ReactNode): string {
  return React.Children.toArray(children)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : React.isValidElement<{ children?: React.ReactNode }>(c) ? textOf(c.props.children) : ''))
    .join('');
}

const heading = (Tag: 'h1' | 'h2' | 'h3') =>
  function Heading({ children }: { children?: React.ReactNode }) {
    return <Tag id={headingId(textOf(children))}>{children}</Tag>;
  };

export function RichText({ block }: { block: RichTextBlock }) {
  return (
    <div
      className="prose prose-lg max-w-[60ch] break-words prose-headings:font-[family-name:var(--font-display)] prose-headings:font-bold prose-headings:tracking-[-0.5px] prose-headings:text-[var(--color-ink)] prose-headings:scroll-mt-28 prose-p:text-[var(--color-body)] prose-p:leading-[1.68] prose-a:text-[var(--color-link)] prose-pre:overflow-x-auto prose-table:block prose-table:overflow-x-auto prose-table:max-w-full"
    >
      <ReactMarkdown components={{ img: MarkdownImage, h1: heading('h1'), h2: heading('h2'), h3: heading('h3') }}>
        {block.body}
      </ReactMarkdown>
    </div>
  );
}
