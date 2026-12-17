import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Film,
  FolderUp,
  Link2,
  Maximize2,
  Minimize2,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
} from "lucide-react";
import type { ChapterData, ChapterId } from "../data/chapters";
import type { ResolvedVideoSource } from "../utils/videoStorage";
import { ResilientImage } from "./ResilientImage";

interface VideoShowcasePlayerProps {
  chapters: ChapterData[];
  activeChapterIndex: number;
  onChapterChange: (index: number) => void;
  videoSources: Partial<Record<ChapterId, ResolvedVideoSource>>;
  videoUrlInputs: Partial<Record<ChapterId, string>>;
  onUploadSingleVideo: (chapterId: ChapterId, file: File) => void;
  onUploadBatchVideos: (files: File[]) => void;
  onSetVideoUrl: (chapterId: ChapterId, url: string) => void;
  onRemoveVideo: (chapterId: ChapterId) => void;
  theaterMode: boolean;
  onToggleTheater: () => void;
  playNonce: number;
}

export const VideoShowcasePlayer: React.FC<VideoShowcasePlayerProps> = ({
  chapters,
  activeChapterIndex,
  onChapterChange,
  videoSources,
  videoUrlInputs,
  onUploadSingleVideo,
  onUploadBatchVideos,
  onSetVideoUrl,
  onRemoveVideo,
  theaterMode,
  onToggleTheater,
  playNonce,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [showManager, setShowManager] = useState(false);
  const [urlDrafts, setUrlDrafts] = useState<Partial<Record<ChapterId, string>>>(videoUrlInputs);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const activeChapter = chapters[activeChapterIndex] ?? chapters[0];
  const activeSource = videoSources[activeChapter.id];
  const loadedCount = chapters.filter((ch) => Boolean(videoSources[ch.id])).length;

  useEffect(() => {
    setUrlDrafts(videoUrlInputs);
  }, [videoUrlInputs]);

  // Attempt playback when parent requests play on a chapter that has a direct video loaded
  useEffect(() => {
    if (playNonce > 0 && activeSource?.kind === "video" && videoRef.current) {
      videoRef.current.currentTime = 0;
      void videoRef.current.play().catch(() => {});
    }
  }, [playNonce, activeSource]);

  const handleVideoEnded = () => {
    if (!autoAdvance) return;
    if (activeChapterIndex < chapters.length - 1) {
      const nextIndex = activeChapterIndex + 1;
      onChapterChange(nextIndex);
      setTimeout(() => {
        if (videoRef.current) {
          void videoRef.current.play().catch(() => {});
        }
      }, 150);
    }
  };

  const handleApplyUrl = (chapterId: ChapterId) => {
    const val = (urlDrafts[chapterId] || "").trim();
    onSetVideoUrl(chapterId, val);
    setSavedNotice(val ? "Đã cập nhật đường dẫn video." : "Đã xóa đường dẫn video.");
    setTimeout(() => setSavedNotice(null), 2400);
  };

  return (
    <div
      className={
        theaterMode
          ? "fixed inset-0 z-50 flex flex-col justify-center overflow-y-auto bg-[#0C0B0A] p-4 sm:p-8"
          : "w-full"
      }
    >
      <div className={theaterMode ? "mx-auto w-full max-w-6xl" : "w-full"}>
        {/* Screening Room Container */}
        <div className="overflow-hidden border border-stone-800 bg-[#121210] shadow-sm">
          {/* 16:9 Video Stage */}
          <div className="relative aspect-video w-full bg-[#0F0E0D]">
            {activeSource?.kind === "video" ? (
              <video
                key={`${activeChapter.id}-${activeSource.src}`}
                ref={videoRef}
                src={activeSource.src}
                poster={activeChapter.imageUrl}
                controls
                playsInline
                onEnded={handleVideoEnded}
                className="h-full w-full bg-black object-contain"
              />
            ) : activeSource?.kind === "iframe" ? (
              <iframe
                key={`${activeChapter.id}-${activeSource.embedUrl}`}
                src={activeSource.embedUrl}
                title={`Video ${activeChapter.indexLabel}. ${activeChapter.title}`}
                className="h-full w-full border-0 bg-black"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            ) : (
              /* Clean Empty-Slot State with Cultural Poster Image & Direct Upload Affordance */
              <div className="relative h-full w-full">
                <ResilientImage
                  src={activeChapter.imageUrl}
                  alt={`${activeChapter.title} — ${activeChapter.subtitleLabel}`}
                  title={activeChapter.title}
                  className="h-full w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/35" />

                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                  <p className="font-mono text-xs tracking-widest uppercase text-stone-300">
                    Phần {activeChapter.indexLabel} / 04 · Chờ gắn video của bạn
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
                    {activeChapter.indexLabel}. {activeChapter.title}
                  </h3>
                  <p className="mt-2 max-w-lg text-sm text-stone-200">
                    {activeChapter.shortIntro}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <label className="inline-flex h-11 cursor-pointer items-center gap-2 bg-[#14532D] px-5 text-xs font-medium text-white transition-colors hover:bg-[#166534] whitespace-nowrap">
                      <Upload className="h-4 w-4" />
                      <span>Tải video {activeChapter.title}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onUploadSingleVideo(activeChapter.id, file);
                          e.target.value = "";
                        }}
                      />
                    </label>

                    <label className="inline-flex h-11 cursor-pointer items-center gap-2 border border-stone-400/70 bg-black/50 px-5 text-xs font-medium text-white transition-colors hover:bg-black/75 whitespace-nowrap">
                      <FolderUp className="h-4 w-4" />
                      <span>Chọn cả 4 video theo thứ tự</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/*"
                        multiple
                        className="sr-only"
                        onChange={(e) => {
                          const list = e.target.files ? Array.from(e.target.files) : [];
                          if (list.length > 0) onUploadBatchVideos(list);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Playlist Bar — Exact Order: 01. Nhà Rông → 02. Cồng Chiêng → 03. Cây Nêu → 04. Múa Xoang */}
          <div className="border-t border-stone-800 bg-[#161513] px-4 py-4 sm:px-6">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {chapters.map((ch, idx) => {
                const isActive = idx === activeChapterIndex;
                const src = videoSources[ch.id];
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onChapterChange(idx)}
                    className={`flex flex-col items-start justify-between gap-1 px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-300 ${
                      isActive
                        ? "bg-stone-100 text-stone-950"
                        : "bg-stone-900/90 text-stone-300 hover:bg-stone-800 hover:text-white"
                    }`}
                  >
                    <span className="w-full truncate text-xs font-semibold whitespace-nowrap">
                      <span className="mr-1.5 font-mono tabular-nums opacity-70">{ch.indexLabel}.</span>
                      {ch.title}
                    </span>
                    <span
                      className={`w-full truncate text-[11px] ${
                        isActive ? "text-stone-600" : "text-stone-400"
                      }`}
                    >
                      {isActive ? "Đang trình chiếu" : src ? ch.subtitleLabel : "Chưa có video"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Controls Row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-800/80 pt-3.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChapterChange(Math.max(0, activeChapterIndex - 1))}
                  disabled={activeChapterIndex === 0}
                  className="inline-flex h-10 items-center gap-1.5 border border-stone-700 px-3 text-xs font-medium text-stone-200 transition-colors hover:bg-stone-800 disabled:opacity-35 whitespace-nowrap"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                  <span>Phần trước</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onChapterChange(Math.min(chapters.length - 1, activeChapterIndex + 1))
                  }
                  disabled={activeChapterIndex === chapters.length - 1}
                  className="inline-flex h-10 items-center gap-1.5 border border-stone-700 px-3 text-xs font-medium text-stone-200 transition-colors hover:bg-stone-800 disabled:opacity-35 whitespace-nowrap"
                >
                  <span>Phần tiếp</span>
                  <SkipForward className="h-3.5 w-3.5" />
                </button>

                <span className="ml-2 font-mono text-xs tabular-nums text-stone-400">
                  Phần {activeChapter.indexLabel} / 04 · {loadedCount}/4 video
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoAdvance((v) => !v)}
                  className={`inline-flex h-10 items-center gap-1.5 border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    autoAdvance
                      ? "border-stone-500 bg-stone-800 text-white"
                      : "border-stone-800 text-stone-400 hover:text-stone-200"
                  }`}
                >
                  <span>Tự động chuyển phần: {autoAdvance ? "Bật" : "Tắt"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowManager((v) => !v)}
                  className={`inline-flex h-10 items-center gap-1.5 border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    showManager
                      ? "border-stone-300 bg-stone-100 text-stone-950"
                      : "border-stone-700 text-stone-200 hover:bg-stone-800"
                  }`}
                >
                  <Film className="h-3.5 w-3.5" />
                  <span>{showManager ? "Ẩn tùy chỉnh video" : "Thay đổi video"}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleTheater}
                  aria-label={theaterMode ? "Thu nhỏ trình phát" : "Xem chế độ rạp chiếu"}
                  className="inline-flex h-10 w-10 items-center justify-center border border-stone-700 text-stone-200 transition-colors hover:bg-stone-800"
                >
                  {theaterMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Video Attachment Manager — Local Files (saved in browser) or Direct/Drive/YouTube Links */}
            {showManager && (
              <div className="mt-4 border-t border-stone-800 pt-4">
                <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h4 className="text-sm font-medium text-stone-100">
                      Gắn 4 video của bạn theo đúng thứ tự: Nhà Rông → Cồng Chiêng → Cây Nêu → Múa Xoang
                    </h4>
                    <p className="mt-0.5 text-xs text-stone-400">
                      Chọn tệp video từ máy (tự lưu lại trong trình duyệt) hoặc dán đường link Google Drive / YouTube / MP4 để chia sẻ qua liên kết.
                    </p>
                  </div>

                  <label className="inline-flex h-9 cursor-pointer items-center gap-2 bg-[#14532D] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#166534] whitespace-nowrap shrink-0">
                    <FolderUp className="h-3.5 w-3.5" />
                    <span>Chọn nhanh cả 4 video</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/*"
                      multiple
                      className="sr-only"
                      onChange={(e) => {
                        const list = e.target.files ? Array.from(e.target.files) : [];
                        if (list.length > 0) onUploadBatchVideos(list);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                {savedNotice && (
                  <p className="mb-3 flex items-center gap-1.5 text-xs text-stone-200">
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{savedNotice}</span>
                  </p>
                )}

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                  {chapters.map((ch, idx) => {
                    const current = videoSources[ch.id];
                    const draft = urlDrafts[ch.id] ?? "";
                    return (
                      <div
                        key={ch.id}
                        className="flex flex-col justify-between border border-stone-800 bg-stone-900/75 p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onChapterChange(idx)}
                              className="text-left text-xs font-semibold text-stone-100 hover:underline"
                            >
                              <span className="mr-1 font-mono text-stone-400">{ch.indexLabel}.</span>
                              {ch.title}
                            </button>
                            {current && (
                              <button
                                type="button"
                                onClick={() => onRemoveVideo(ch.id)}
                                aria-label={`Gỡ video ${ch.title}`}
                                className="text-stone-400 hover:text-red-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>

                          <p className="mt-1 truncate text-[11px] text-stone-400">
                            {current ? current.label : "Chưa gắn video"}
                          </p>
                        </div>

                        <div className="mt-3 space-y-2">
                          <label className="flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 border border-stone-700 bg-stone-800 px-2.5 text-xs font-medium text-stone-100 transition-colors hover:bg-stone-700 whitespace-nowrap">
                            <Upload className="h-3.5 w-3.5" />
                            <span>{current?.isLocalFile ? "Đổi tệp video" : "Chọn video từ máy"}</span>
                            <input
                              type="file"
                              accept="video/mp4,video/webm,video/quicktime,video/*"
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) onUploadSingleVideo(ch.id, file);
                                e.target.value = "";
                              }}
                            />
                          </label>

                          <div className="flex items-center gap-1">
                            <input
                              type="url"
                              value={draft}
                              onChange={(e) =>
                                setUrlDrafts((prev) => ({ ...prev, [ch.id]: e.target.value }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleApplyUrl(ch.id);
                                }
                              }}
                              placeholder="Hoặc dán link Drive / YouTube / MP4"
                              aria-label={`Đường dẫn video cho ${ch.title}`}
                              className="h-8 min-w-0 flex-1 border border-stone-700 bg-stone-950 px-2 text-[11px] text-stone-200 placeholder:text-stone-500 focus:border-stone-400 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleApplyUrl(ch.id)}
                              aria-label={`Lưu link video ${ch.title}`}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700"
                            >
                              <Link2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
