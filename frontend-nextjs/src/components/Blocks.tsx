import { ArticleBlock } from '@/src/types/strapi';
import { RichText } from './blocks/RichText';
import { Quote } from './blocks/Quote';
import { MediaBlock } from './blocks/MediaBlock';
import dynamic from 'next/dynamic';

// Swiper (JS + CSS) só é baixado nas páginas que têm galeria.
const SliderBlock = dynamic(() => import('./blocks/SliderBlock').then((m) => m.SliderBlock));

export function Blocks({ blocks }: { blocks: ArticleBlock[] }) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="flex flex-col gap-10 max-w-[720px] w-full">
      {blocks.map((block) => {
        switch (block.__component) {
          case 'shared.rich-text':
            return <RichText key={`${block.__component}-${block.id}`} block={block} />;
          case 'shared.quote':
            return <Quote key={`${block.__component}-${block.id}`} block={block} />;
          case 'shared.media':
            return <MediaBlock key={`${block.__component}-${block.id}`} block={block} />;
          case 'shared.slider':
            return <SliderBlock key={`${block.__component}-${block.id}`} block={block} />;
          default:
            console.warn(`Block type not supported: ${(block as { __component?: string }).__component}`);
            return null;
        }
      })}
    </div>
  );
}
