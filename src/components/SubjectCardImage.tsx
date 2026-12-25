import { useState } from "react";
import { BookOpen } from "lucide-react";

interface SubjectCardImageProps {
  src: string;
  alt: string;
  title: string;
  accentHex: string;
  softBg: string;
  className?: string;
}

export default function SubjectCardImage({
  src,
  alt,
  title,
  accentHex,
  softBg,
  className = "",
}: SubjectCardImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 text-center p-4 ${className}`}
        style={{
          background: `linear-gradient(135deg, ${softBg} 0%, #FFFFFF 100%)`,
          color: accentHex,
        }}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-7 h-7 opacity-80" />
        <span className="font-display text-sm font-semibold text-slate-800">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
