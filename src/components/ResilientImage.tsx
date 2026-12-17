import React, { useState } from "react";
import { Mountain } from "lucide-react";

interface ResilientImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  title,
  className = "h-full w-full object-cover",
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-stone-900 via-stone-800 to-[#14532D] p-6 text-center text-stone-200">
        <Mountain className="mb-2 h-7 w-7 opacity-75" />
        <span className="font-serif text-base font-medium">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
