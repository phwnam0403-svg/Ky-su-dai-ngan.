import React from "react";
import { Play } from "lucide-react";
import type { ChapterData, ChapterId } from "../data/chapters";
import type { ResolvedVideoSource } from "../utils/videoStorage";
import { ResilientImage } from "./ResilientImage";

interface ExhibitionJourneyProps {
  chapters: ChapterData[];
  activeChapterIndex: number;
  videoSources: Partial<Record<ChapterId, ResolvedVideoSource>>;
  onSelectAndWatch: (index: number) => void;
}

export const ExhibitionJourney: React.FC<ExhibitionJourneyProps> = ({
  chapters,
  activeChapterIndex,
  videoSources,
  onSelectAndWatch,
}) => {
  return (
    <section id="bon-di-san" className="border-t border-stone-200 py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-stone-200 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-stone-500">
              Bốn biểu tượng văn hóa · Đúng trình tự chuỗi video
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Nhà Rông · Cồng Chiêng · Cây Nêu · Múa Xoang
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-stone-600">
            Mỗi phần giới thiệu đi kèm trực tiếp với một đoạn video trong hành trình khám phá bản sắc đại ngàn phía Tây Quảng Ngãi.
          </p>
        </div>

        <div className="space-y-24">
          {chapters.map((chapter, idx) => {
            const isActive = idx === activeChapterIndex;
            const hasVideo = Boolean(videoSources[chapter.id]);
            const isEven = idx % 2 === 1;

            return (
              <article
                key={chapter.id}
                id={`chuong-${chapter.id}`}
                className="scroll-mt-24 border-b border-stone-200 pb-20 last:border-b-0 last:pb-0"
              >
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                    <span className="font-mono font-medium tabular-nums text-stone-900">
                      Phần {chapter.indexLabel} / 04
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{chapter.accessionNo}</span>
                    <span aria-hidden="true">·</span>
                    <span>{chapter.region}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectAndWatch(idx)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                      isActive
                        ? "bg-[#14532D] text-white hover:bg-[#166534]"
                        : "border border-stone-300 bg-white text-stone-900 hover:border-stone-900"
                    }`}
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>
                      {hasVideo
                        ? `Xem video phần ${chapter.indexLabel}`
                        : `Mở phần ${chapter.indexLabel} để gắn video`}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
                  <div className={`lg:col-span-7 ${isEven ? "lg:order-2" : ""}`}>
                    <figure>
                      <div className="aspect-video w-full overflow-hidden border border-stone-200 bg-stone-100">
                        <ResilientImage
                          src={chapter.imageUrl}
                          alt={`${chapter.title} — ${chapter.subtitleLabel}`}
                          title={chapter.title}
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                        />
                      </div>
                      <figcaption className="mt-3 font-serif text-xs italic text-stone-500">
                        {chapter.figureCaption}
                      </figcaption>
                    </figure>

                    <blockquote className="mt-8 border-y border-stone-200 py-6">
                      <p className="font-serif text-xl italic leading-relaxed text-stone-800 sm:text-2xl">
                        “{chapter.pullQuote}”
                      </p>
                    </blockquote>
                  </div>

                  <div className={`lg:col-span-5 ${isEven ? "lg:order-1" : ""}`}>
                    <h3 className="font-serif text-3xl font-semibold text-stone-900">
                      {chapter.indexLabel}. {chapter.title}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-[#14532D]">
                      {chapter.subtitleLabel}
                    </p>

                    <div className="mt-6 space-y-4 text-[15px] leading-[1.8] text-stone-700">
                      {chapter.editorialEssay.map((paragraph, pIdx) => (
                        <p
                          key={pIdx}
                          className={
                            pIdx === 0
                              ? "first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-serif first-letter:text-4xl first-letter:font-semibold first-letter:leading-none first-letter:text-stone-900"
                              : ""
                          }
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    <dl className="mt-8 divide-y divide-stone-200 border-y border-stone-200 text-xs">
                      <div className="grid grid-cols-3 gap-3 py-3">
                        <dt className="font-medium text-stone-500">Chủ thể</dt>
                        <dd className="col-span-2 text-stone-800">{chapter.community}</dd>
                      </div>
                      <div className="grid grid-cols-3 gap-3 py-3">
                        <dt className="font-medium text-stone-500">Chất liệu</dt>
                        <dd className="col-span-2 text-stone-800">{chapter.medium}</dd>
                      </div>
                      <div className="grid grid-cols-3 gap-3 py-3">
                        <dt className="font-medium text-stone-500">Giá trị cốt lõi</dt>
                        <dd className="col-span-2 text-stone-800">{chapter.significance}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
