import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Play } from "lucide-react";
import { CHAPTERS, HERO_IMAGE, type ChapterId } from "./data/chapters";
import {
  deleteLocalVideo,
  loadAllLocalVideos,
  parseExternalVideoUrl,
  saveLocalVideo,
  type ResolvedVideoSource,
} from "./utils/videoStorage";
import { VideoShowcasePlayer } from "./components/VideoShowcasePlayer";
import { ExhibitionJourney } from "./components/ExhibitionJourney";
import { ShareSection } from "./components/ShareSection";
import { ResilientImage } from "./components/ResilientImage";

const URL_STORAGE_KEY = "tqn_external_video_urls_v1";

export default function App() {
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);
  const [theaterMode, setTheaterMode] = useState<boolean>(false);
  const [playNonce, setPlayNonce] = useState<number>(0);
  const [headerCopied, setHeaderCopied] = useState<boolean>(false);

  const [localVideos, setLocalVideos] = useState<
    Partial<Record<ChapterId, { objectUrl: string; fileName: string }>>
  >({});
  const [videoUrlInputs, setVideoUrlInputs] = useState<Partial<Record<ChapterId, string>>>({});
  const objectUrlsRef = useRef<string[]>([]);

  // Hydrate URL query parameters (?chapter=1&mode=theater&v1=...&v2=...&v3=...&v4=...) + saved localStorage URLs + IndexedDB local videos
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const chParam = Number(params.get("chapter"));
    if (chParam >= 1 && chParam <= CHAPTERS.length) {
      setActiveChapterIndex(chParam - 1);
    }
    if (params.get("mode") === "theater") {
      setTheaterMode(true);
    }

    let savedUrls: Partial<Record<ChapterId, string>> = {};
    try {
      const raw = localStorage.getItem(URL_STORAGE_KEY);
      if (raw) {
        savedUrls = JSON.parse(raw) as Partial<Record<ChapterId, string>>;
      }
    } catch {
      // ignore storage read error
    }

    const mergedUrls: Partial<Record<ChapterId, string>> = { ...savedUrls };
    CHAPTERS.forEach((ch, idx) => {
      const qVal = params.get(`v${idx + 1}`);
      if (qVal && qVal.trim()) {
        mergedUrls[ch.id] = qVal.trim();
      }
    });
    setVideoUrlInputs(mergedUrls);

    let active = true;
    void loadAllLocalVideos().then((records) => {
      if (!active) return;
      const next: Partial<Record<ChapterId, { objectUrl: string; fileName: string }>> = {};
      records.forEach((rec) => {
        const objectUrl = URL.createObjectURL(rec.blob);
        objectUrlsRef.current.push(objectUrl);
        next[rec.chapterId] = {
          objectUrl,
          fileName: rec.fileName,
        };
      });
      setLocalVideos(next);
    });

    return () => {
      active = false;
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      objectUrlsRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!theaterMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTheaterMode(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [theaterMode]);

  // Resolve final playback source for each chapter (local file > pasted URL > bundled chapter video)
  const videoSources = useMemo(() => {
    const map: Partial<Record<ChapterId, ResolvedVideoSource>> = {};
    CHAPTERS.forEach((ch) => {
      const local = localVideos[ch.id];
      if (local) {
        map[ch.id] = {
          kind: "video",
          src: local.objectUrl,
          label: local.fileName,
          isLocalFile: true,
        };
        return;
      }
      const extUrl = videoUrlInputs[ch.id];
      if (extUrl) {
        const parsed = parseExternalVideoUrl(extUrl);
        if (parsed) {
          map[ch.id] = parsed;
          return;
        }
      }
      if (ch.videoUrl) {
        map[ch.id] = {
          kind: "video",
          src: ch.videoUrl,
          label: `Video ${ch.indexLabel} · ${ch.title}`,
          isLocalFile: false,
        };
      }
    });
    return map;
  }, [localVideos, videoUrlInputs]);

  const hasLocalOnlyVideos = useMemo(() => {
    return CHAPTERS.some((ch) => Boolean(localVideos[ch.id]) && !videoUrlInputs[ch.id]?.trim());
  }, [localVideos, videoUrlInputs]);

  const handleUploadSingleVideo = useCallback((chapterId: ChapterId, file: File) => {
    const objectUrl = URL.createObjectURL(file);
    objectUrlsRef.current.push(objectUrl);

    setLocalVideos((prev) => {
      const existing = prev[chapterId];
      if (existing) {
        URL.revokeObjectURL(existing.objectUrl);
      }
      return {
        ...prev,
        [chapterId]: { objectUrl, fileName: file.name },
      };
    });

    void saveLocalVideo(chapterId, file).catch(() => {});
  }, []);

  const handleUploadBatchVideos = useCallback(
    (files: File[]) => {
      const sorted = [...files].slice(0, CHAPTERS.length);
      sorted.forEach((file, idx) => {
        const chapter = CHAPTERS[idx];
        if (chapter) {
          handleUploadSingleVideo(chapter.id, file);
        }
      });
      if (sorted.length > 0) {
        setActiveChapterIndex(0);
      }
    },
    [handleUploadSingleVideo]
  );

  const handleSetVideoUrl = useCallback((chapterId: ChapterId, url: string) => {
    const cleaned = url.trim();
    setVideoUrlInputs((prev) => {
      const next = { ...prev };
      if (cleaned) {
        next[chapterId] = cleaned;
      } else {
        delete next[chapterId];
      }
      try {
        localStorage.setItem(URL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });

    // If user explicitly enters an external URL, clear local override for that slot so URL plays immediately
    if (cleaned) {
      setLocalVideos((prev) => {
        const existing = prev[chapterId];
        if (existing) {
          URL.revokeObjectURL(existing.objectUrl);
          const next = { ...prev };
          delete next[chapterId];
          return next;
        }
        return prev;
      });
      void deleteLocalVideo(chapterId).catch(() => {});
    }
  }, []);

  const handleRemoveVideo = useCallback((chapterId: ChapterId) => {
    setLocalVideos((prev) => {
      const existing = prev[chapterId];
      if (existing) {
        URL.revokeObjectURL(existing.objectUrl);
      }
      const next = { ...prev };
      delete next[chapterId];
      return next;
    });
    void deleteLocalVideo(chapterId).catch(() => {});

    setVideoUrlInputs((prev) => {
      const next = { ...prev };
      delete next[chapterId];
      try {
        localStorage.setItem(URL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleCopyCurrentLink = useCallback(async () => {
    const params = new URLSearchParams();
    params.set("chapter", String(activeChapterIndex + 1));
    CHAPTERS.forEach((ch, idx) => {
      const u = (videoUrlInputs[ch.id] || "").trim();
      if (u) params.set(`v${idx + 1}`, u);
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.createElement("textarea");
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setHeaderCopied(true);
    setTimeout(() => setHeaderCopied(false), 2200);
  }, [activeChapterIndex, videoUrlInputs]);

  const handleSelectAndWatch = useCallback((index: number) => {
    setActiveChapterIndex(index);
    setPlayNonce((n) => n + 1);
    const el = document.getElementById("video");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1C1917]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#FAFAF8]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
          <a
            href="#video"
            className="font-serif text-xl font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
          >
            Tây Quảng Ngãi
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-7 text-sm font-medium text-stone-600 md:flex"
          >
            <a
              href="#video"
              className="transition-colors hover:text-stone-950 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Video
            </a>
            <a
              href="#gioi-thieu"
              className="transition-colors hover:text-stone-950 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Giới thiệu
            </a>
            <a
              href="#bon-di-san"
              className="transition-colors hover:text-stone-950 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              4 Di sản
            </a>
            <a
              href="#chia-se"
              className="transition-colors hover:text-stone-950 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Chia sẻ
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleCopyCurrentLink}
              className="inline-flex h-10 items-center gap-2 bg-[#14532D] px-4 text-xs font-medium text-white transition-colors hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              {headerCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{headerCopied ? "Đã sao chép" : "Sao chép link"}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Section 1: Hero & 4-Video Sequential Showcase Player */}
        <section id="video" className="scroll-mt-16 pb-16 pt-10 lg:pb-24 lg:pt-14">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-6 border-b border-stone-200 pb-8 lg:flex-row lg:items-end">
              <div className="max-w-3xl">
                <p className="text-xs tracking-widest uppercase text-stone-500">
                  Trang giới thiệu văn hóa đại ngàn · Chuỗi 4 video liên hoàn
                </p>
                <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.12] tracking-tight text-stone-950">
                  Tây Quảng Ngãi qua bốn biểu tượng di sản
                </h1>
                <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-stone-600">
                  Khám phá vẻ đẹp núi rừng và đời sống lễ hội của đồng bào vùng cao phía Tây Quảng Ngãi qua 4 đoạn video theo đúng trình tự: Nhà Rông, Cồng Chiêng, Cây Nêu và Múa Xoang.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSelectAndWatch(0)}
                  className="inline-flex h-11 items-center gap-2 bg-stone-900 px-5 text-xs font-medium text-white transition-colors hover:bg-[#14532D] whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4" />
                  <span>Xem từ phần 01</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheaterMode(true)}
                  className="text-xs font-medium text-stone-700 underline decoration-stone-400 underline-offset-4 transition-colors hover:text-stone-950 whitespace-nowrap shrink-0"
                >
                  Chế độ rạp chiếu
                </button>
              </div>
            </div>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-stone-900">Thứ tự phát video:</span>
                <span>01. Nhà Rông</span>
                <span aria-hidden="true">→</span>
                <span>02. Cồng Chiêng</span>
                <span aria-hidden="true">→</span>
                <span>03. Cây Nêu</span>
                <span aria-hidden="true">→</span>
                <span>04. Múa Xoang</span>
              </div>
              <span>Tự động phát nối tiếp trọn bộ 4 video</span>
            </div>

            <VideoShowcasePlayer
              chapters={CHAPTERS}
              activeChapterIndex={activeChapterIndex}
              onChapterChange={setActiveChapterIndex}
              videoSources={videoSources}
              videoUrlInputs={videoUrlInputs}
              onUploadSingleVideo={handleUploadSingleVideo}
              onUploadBatchVideos={handleUploadBatchVideos}
              onSetVideoUrl={handleSetVideoUrl}
              onRemoveVideo={handleRemoveVideo}
              theaterMode={theaterMode}
              onToggleTheater={() => setTheaterMode((v) => !v)}
              playNonce={playNonce}
            />
          </div>
        </section>

        {/* Section 2: General Introduction to Tây Quảng Ngãi */}
        <section id="gioi-thieu" className="border-t border-stone-200 bg-[#F4F1EA] py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs tracking-widest uppercase text-stone-500">
                  Tổng quan vùng đất · Miền Tây Quảng Ngãi
                </p>
                <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
                  Nơi dãy Trường Sơn lưu giữ hồn cốt đại ngàn
                </h2>
                <div className="mt-6 space-y-4 text-[15px] leading-[1.8] text-stone-700">
                  <p className="first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-serif first-letter:text-4xl first-letter:font-semibold first-letter:leading-none first-letter:text-stone-900">
                    Nằm dọc sườn đông dãy Trường Sơn hùng vĩ, miền Tây Quảng Ngãi trải dài qua các huyện miền núi Ba Tơ, Sơn Hà, Sơn Tây, Minh Long và Trà Bồng. Vùng đất này được thiên nhiên ban tặng những cánh rừng nguyên sinh xanh thẳm, dòng sông Re thơ mộng và khí hậu mát lành quanh năm.
                  </p>
                  <p>
                    Đây cũng là không gian sinh tụ lâu đời của đồng bào các dân tộc Hrê, Cor, Ca Dong — những chủ nhân gìn giữ kho tàng văn hóa bản địa đậm đà bản sắc. Khi mùa lễ hội về, bốn biểu tượng Nhà Rông, Cồng Chiêng, Cây Nêu và Múa Xoang cùng hòa quyện, khắc họa trọn vẹn sức sống và lòng mến khách của người dân Tây Quảng Ngãi.
                  </p>
                </div>

                <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-stone-300 pt-6 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-stone-500">Địa bàn miền núi</dt>
                    <dd className="mt-1 font-serif text-lg font-semibold text-stone-900">
                      5 huyện vùng cao
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-stone-500">Cộng đồng bản địa</dt>
                    <dd className="mt-1 font-serif text-lg font-semibold text-stone-900">
                      Hrê · Cor · Ca Dong
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="text-xs text-stone-500">Trình tự di sản</dt>
                    <dd className="mt-1 font-serif text-lg font-semibold text-stone-900">
                      4 biểu tượng tiêu biểu
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-6">
                <figure className="flex h-full flex-col">
                  <div className="aspect-video w-full flex-1 overflow-hidden border border-stone-300 bg-stone-200 lg:aspect-auto lg:min-h-[380px]">
                    <ResilientImage
                      src={HERO_IMAGE}
                      alt="Núi rừng và sông suối miền Tây Quảng Ngãi trong sương sớm"
                      title="Đại ngàn Tây Quảng Ngãi"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 font-serif text-xs italic text-stone-500">
                    Bình minh trên dãy Trường Sơn và thung lũng sông suối phía Tây Quảng Ngãi.
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: The 4 Ordered Cultural Icons */}
        <ExhibitionJourney
          chapters={CHAPTERS}
          activeChapterIndex={activeChapterIndex}
          videoSources={videoSources}
          onSelectAndWatch={handleSelectAndWatch}
        />

        {/* Section 4: Shareable Link */}
        <ShareSection
          chapters={CHAPTERS}
          videoUrlInputs={videoUrlInputs}
          hasLocalOnlyVideos={hasLocalOnlyVideos}
          onOpenTheater={() => setTheaterMode(true)}
        />
      </main>

      <footer className="border-t border-stone-200 bg-[#FAFAF8] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 text-xs text-stone-500 sm:flex-row sm:items-center lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-serif text-sm font-medium text-stone-900">Tây Quảng Ngãi</span>
            <span aria-hidden="true">·</span>
            <span>Trang giới thiệu văn hóa đại ngàn: Nhà Rông · Cồng Chiêng · Cây Nêu · Múa Xoang</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#video" className="hover:text-stone-900 whitespace-nowrap">
              Video
            </a>
            <a href="#gioi-thieu" className="hover:text-stone-900 whitespace-nowrap">
              Giới thiệu
            </a>
            <a href="#bon-di-san" className="hover:text-stone-900 whitespace-nowrap">
              4 Di sản
            </a>
            <a href="#chia-se" className="hover:text-stone-900 whitespace-nowrap">
              Chia sẻ
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
