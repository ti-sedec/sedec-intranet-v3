"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Swiper as SwiperInstance } from 'swiper';
import Image from 'next/image';
import { SliderBlock as SliderBlockType, StrapiImage } from '@/src/types/strapi';
import { getStrapiMedia } from '@/src/lib/strapi';
import { MediaLightbox } from './MediaLightbox';

import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, EffectFade, Navigation, Pagination, Autoplay } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

export function SliderBlock({ block }: { block: SliderBlockType }) {
  const [selectedImage, setSelectedImage] = useState<StrapiImage | null>(null);
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [playing, setPlaying] = useState(true);

  // Quem pede menos movimento não recebe troca automática de slides.
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    swiperRef.current?.autoplay?.stop();
  }, []);

  const toggleAutoplay = () => {
    const autoplay = swiperRef.current?.autoplay;
    if (!autoplay) return;
    // `playing` acompanha os eventos do Swiper, que também param ao interagir com a galeria.
    if (playing) autoplay.stop();
    else autoplay.start();
  };

  if (!block.files || block.files.length === 0) return null;

  return (
    <figure className="m-0">
      <div className="relative rounded-[5px] overflow-hidden border border-[var(--color-border)]">
        <span className="absolute top-3 left-3 z-10 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] bg-[var(--color-ink)] text-white px-2 py-1 rounded-[3px]">
          Galeria
        </span>
        <button
          type="button"
          onClick={toggleAutoplay}
          aria-pressed={!playing}
          aria-label={playing ? 'Pausar troca automática de fotos' : 'Retomar troca automática de fotos'}
          className="absolute top-2 right-2 z-10 grid place-items-center w-11 h-11 rounded bg-[var(--color-ink)] text-white hover:bg-[var(--color-accent-strong)]"
        >
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
        <Swiper
          modules={[A11y, EffectFade, Navigation, Pagination, Autoplay]}
          onSwiper={(s) => {
            swiperRef.current = s;
          }}
          onAutoplayStart={() => setPlaying(true)}
          onAutoplayStop={() => setPlaying(false)}
          a11y={{
            prevSlideMessage: 'Foto anterior',
            nextSlideMessage: 'Próxima foto',
            firstSlideMessage: 'Esta é a primeira foto',
            lastSlideMessage: 'Esta é a última foto',
            paginationBulletMessage: 'Ir para a foto {{index}}',
          }}
          effect="fade"
          autoHeight={true}
          observer={true}
          observeParents={true}
          loop={true}
          navigation={true}
          pagination={{ clickable: true, type: 'fraction' }}
          autoplay={{ delay: 7000, disableOnInteraction: true, pauseOnMouseEnter: true }}
          className="bg-[var(--color-surface-alt)]"
          onClick={(swiper) => {
            if (typeof swiper.clickedIndex === 'number' && block.files[swiper.clickedIndex]) {
              setSelectedImage(block.files[swiper.clickedIndex]);
            }
          }}
        >
          {block.files.map((file: StrapiImage) => {
            const imageUrl = getStrapiMedia(file.url);
            if (!imageUrl) return null;
            return (
              <SwiperSlide key={file.id}>
                <div
                  className="relative w-full cursor-pointer flex items-center justify-center overflow-hidden"
                  style={{ aspectRatio: "16/9" }}
                >
                  <Image
                    src={imageUrl}
                    alt={file.alternativeText || file.name || 'Imagem da galeria'}
                    fill
                    className="object-cover"
                  />
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>

      {selectedImage?.caption && (
        <figcaption className="mt-2.5 text-[13px] text-[var(--color-muted)] leading-relaxed">
          {selectedImage.caption}
        </figcaption>
      )}

      <MediaLightbox media={selectedImage} onClose={() => setSelectedImage(null)} />
    </figure>
  );
}
