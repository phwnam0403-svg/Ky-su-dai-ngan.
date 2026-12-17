import React, { useMemo, useState } from "react";
import { Check, Copy, ExternalLink, Maximize2 } from "lucide-react";
import { HERO_IMAGE, type ChapterData, type ChapterId } from "../data/chapters";
import { ResilientImage } from "./ResilientImage";

interface ShareSectionProps {
  chapters: ChapterData[];
  videoUrlInputs: Partial<Record<ChapterId, string>>;
  hasLocalOnlyVideos: boolean;
  onOpenTheater: () => void;
}

export const ShareSection: React.FC<ShareSectionProps> = ({
  chapters,
  videoUrlInputs,
  hasLocalOnlyVideos,
  onOpenTheater,
}) => {
  const [startChapter, setStartChapter] = useState<number>(1);
  const [openInTheater, setOpenInTheater] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const shareUrl = useMemo(() => {
    const base =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}`
        : "https://tay-quang-ngai.example";
    const params = new URLSearchParams();
    params.set("chapter", String(startChapter));
    if (openInTheater) {
      params.set("mode", "theater");
    }
    chapters.forEach((ch, idx) => {
      const url = (videoUrlInputs[ch.id] || "").trim();
      if (url) {
        params.set(`v${idx + 1}`, url);
      }
    });
    return `${base}?${params.toString()}`;
  }, [chapters, openInTheater, startChapter, videoUrlInputs]);

  const introCaption = useMemo(() => {
    return [
      "Tây Quảng Ngãi — Ký Sự Đại Ngàn",
      "Mời bạn khám phá nét đẹp văn hóa miền Tây Quảng Ngãi qua chuỗi 4 video theo thứ tự:",
      "01. Nhà Rông — Mái nhà chung giữa đại ngàn",
      "02. Cồng Chiêng — Thanh âm đồng thau gọi núi rừng",
      "03. Cây Nêu — Cột thiêng nối đất với trời xanh",
      "04. Múa Xoang — Vòng tay nối nhịp bên ánh lửa thiêng",
      `Xem trang giới thiệu tại: ${shareUrl}`,
    ].join("\n");
  }, [shareUrl]);

  const copyText = async (value: string, onSuccess: () => void) => {
    try {
      await navigator.clipboard.writeText(value);
      onSuccess();
    } catch {
      const el = document.createElement("textarea");
      el.value = value;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
      onSuccess();
    }
  };

  return (
    <section id="chia-se" className="border-t border-stone-200 bg-[#F4F1EA] py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs tracking-widest uppercase text-stone-500">
                Liên kết giới thiệu · Chia sẻ trực tuyến
              </p>
              <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
                Chia sẻ trang giới thiệu Tây Quảng Ngãi
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-stone-600">
                Đường dẫn này đã tích hợp sẵn trọn bộ 4 video theo đúng thứ tự Nhà Rông – Cồng Chiêng – Cây Nêu – Múa Xoang. Sao chép và gửi trực tiếp cho người xem để thưởng thức ngay.
              </p>

              {hasLocalOnlyVideos && (
                <p className="mt-4 border border-stone-300 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-stone-700">
                  Lưu ý: Các tệp video tải trực tiếp từ máy tính được lưu cục bộ trên trình duyệt hiện tại của bạn. Để người khác mở link trên máy khác cũng xem được video, hãy dán thêm đường link Google Drive / YouTube / MP4 cho từng phần.
                </p>
              )}

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="share-chapter" className="block text-xs font-medium text-stone-700">
                    Phần mở đầu khi bấm link
                  </label>
                  <select
                    id="share-chapter"
                    value={startChapter}
                    onChange={(e) => setStartChapter(Number(e.target.value))}
                    className="mt-2 h-10 w-full border border-stone-300 bg-white px-3 text-sm text-stone-900 focus:border-[#14532D] focus:outline-none"
                  >
                    {chapters.map((ch) => (
                      <option key={ch.id} value={ch.order}>
                        {ch.indexLabel}. {ch.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-medium text-stone-700">
                    Giao diện khi mở link
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-1 bg-stone-200/80 p-1">
                    <button
                      type="button"
                      onClick={() => setOpenInTheater(false)}
                      className={`py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        !openInTheater ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
                      }`}
                    >
                      Trang đầy đủ
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenInTheater(true)}
                      className={`py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        openInTheater ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
                      }`}
                    >
                      Rạp chiếu
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <label htmlFor="share-url-output" className="block text-xs font-medium text-stone-700">
                  Đường dẫn giới thiệu
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="share-url-output"
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="h-11 flex-1 border border-stone-300 bg-white px-3 font-mono text-xs text-stone-800 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      copyText(shareUrl, () => {
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2400);
                      })
                    }
                    className="inline-flex h-11 items-center justify-center gap-2 bg-[#14532D] px-5 text-xs font-medium text-white transition-colors hover:bg-[#166534] whitespace-nowrap shrink-0"
                  >
                    {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span>{copiedLink ? "Đã sao chép link" : "Sao chép link"}</span>
                  </button>
                </div>
              </div>

              <div className="mt-6 border-t border-stone-300 pt-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-stone-700">
                    Lời giới thiệu kèm link
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(introCaption, () => {
                        setCopiedCaption(true);
                        setTimeout(() => setCopiedCaption(false), 2400);
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] hover:underline whitespace-nowrap"
                  >
                    {copiedCaption ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedCaption ? "Đã sao chép lời dẫn" : "Sao chép lời dẫn"}</span>
                  </button>
                </div>
                <pre className="mt-2.5 overflow-x-auto whitespace-pre-wrap border border-stone-300 bg-white p-3.5 font-sans text-xs leading-relaxed text-stone-700">
                  {introCaption}
                </pre>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-6">
            <figure className="flex h-full flex-col">
              <div className="relative aspect-video w-full flex-1 overflow-hidden border border-stone-300 bg-stone-100 lg:aspect-auto lg:min-h-[380px]">
                <ResilientImage
                  src={HERO_IMAGE}
                  alt="Bình minh trên dãy Trường Sơn miền Tây Quảng Ngãi"
                  title="Toàn cảnh đại ngàn Tây Quảng Ngãi"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 text-white">
                  <p className="font-mono text-xs tracking-wider text-stone-200">
                    BA TƠ · SƠN HÀ · SƠN TÂY · MINH LONG · TRÀ BỒNG
                  </p>
                  <p className="mt-1 font-serif text-2xl font-medium">
                    Miền Tây Quảng Ngãi — Nơi đại ngàn cất tiếng
                  </p>
                </div>
              </div>
              <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 font-serif text-xs italic text-stone-500">
                <span>Toàn cảnh bình minh sương sớm trên núi rừng phía Tây Quảng Ngãi.</span>
                <button
                  type="button"
                  onClick={onOpenTheater}
                  className="inline-flex items-center gap-1.5 font-sans text-xs font-medium not-italic text-stone-900 underline decoration-stone-400 underline-offset-4 hover:text-[#14532D] whitespace-nowrap"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Xem chế độ rạp chiếu</span>
                </button>
              </figcaption>
            </figure>

            <div className="mt-6 flex items-center justify-between border-t border-stone-300 pt-4 text-xs text-stone-500">
              <span>Thứ tự video: Nhà Rông → Cồng Chiêng → Cây Nêu → Múa Xoang</span>
              <a
                href="#video"
                className="inline-flex items-center gap-1 font-medium text-stone-800 hover:text-[#14532D] whitespace-nowrap"
              >
                <span>Lên trình phát video</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
