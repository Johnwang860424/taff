"use client";

import { useState, useRef, useEffect } from "react";
import { Facebook, Instagram, ChevronDown, type LucideIcon } from "lucide-react";
import { SOCIAL_PLATFORMS, SOCIAL_PLATFORM_IDS, type SocialPlatform } from "@/lib/social";

const ICONS: Record<SocialPlatform, LucideIcon> = { instagram: Instagram, facebook: Facebook };

const PlatformIcon = ({ platform }: { platform: SocialPlatform }) => {
  const Icon = ICONS[platform];
  return <Icon size={14} strokeWidth={1.25} className="text-on-surface-variant" />;
};

/** 社群平台下拉選單 (點外面自動收起) */
const SocialPlatformSelect = ({
  value,
  onChange,
  hasError,
}: {
  value: SocialPlatform;
  onChange: (value: SocialPlatform) => void;
  hasError: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-36 shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 border-b ${
          hasError ? "border-error/60" : "border-ghost-line"
        } py-3 text-base font-sans text-on-surface focus:outline-none focus:border-primary transition-colors`}
      >
        <span className="flex items-center gap-2">
          <PlatformIcon platform={value} />
          <span>{SOCIAL_PLATFORMS[value].label}</span>
        </span>
        <ChevronDown
          size={14}
          strokeWidth={1.25}
          className={`text-on-surface-variant/60 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-[calc(100%+4px)] left-0 z-20 w-full bg-background rounded-soft border border-ghost-line shadow-sm overflow-hidden">
          {SOCIAL_PLATFORM_IDS.map((platform) => (
            <button
              key={platform}
              type="button"
              onClick={() => {
                onChange(platform);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-4 py-3 text-sm font-sans transition-colors ${
                value === platform
                  ? "bg-primary-fixed/40 text-primary"
                  : "text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              <PlatformIcon platform={platform} />
              {SOCIAL_PLATFORMS[platform].label}
              {value === platform && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SocialPlatformSelect;
