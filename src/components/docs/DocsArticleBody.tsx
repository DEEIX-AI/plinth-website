"use client";

import { XIcon } from "lucide-react";
import { useEffect, useState } from "react";

interface DocsArticleBodyProps {
  children: React.ReactNode;
}

export function DocsArticleBody({ children }: DocsArticleBodyProps) {
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    if (!zoomedImage) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setZoomedImage(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomedImage]);

  const handleClick = async (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const copyBtn = target.closest<HTMLButtonElement>(".docs-copy-btn");
    if (copyBtn) {
      const code = copyBtn.dataset.copyCode ?? "";
      const copyLabel = copyBtn.dataset.copyLabel ?? "Copy";
      const copiedLabel = copyBtn.dataset.copiedLabel ?? "Copied";
      try {
        await navigator.clipboard.writeText(code);
        copyBtn.textContent = copiedLabel;
        window.setTimeout(() => {
          copyBtn.textContent = copyLabel;
        }, 1600);
      } catch {
        // Ignore clipboard errors in restricted environments.
      }
      return;
    }

    const zoomBtn = target.closest<HTMLButtonElement>(".docs-img-zoom");
    if (zoomBtn) {
      const src = zoomBtn.dataset.zoomSrc;
      const alt = zoomBtn.dataset.zoomAlt ?? "";
      if (src) {
        setZoomedImage({ src, alt });
      }
    }
  };

  return (
    <>
      <div className="docs-prose" onClick={handleClick}>
        {children}
      </div>

      {zoomedImage ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setZoomedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={zoomedImage.alt || "Screenshot preview"}
        >
          <button
            type="button"
            onClick={() => setZoomedImage(null)}
            className="fixed top-4 right-4 rounded-full bg-white/15 p-2 text-white transition-colors hover:bg-white/25"
            aria-label="Close preview"
          >
            <XIcon className="size-5" />
          </button>
          <figure
            className="max-h-[90vh] max-w-[92vw]"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={zoomedImage.src}
              alt={zoomedImage.alt}
              className="max-h-[84vh] max-w-full rounded-xl border border-white/15 bg-white object-contain shadow-2xl"
            />
            {zoomedImage.alt ? (
              <figcaption className="mt-2.5 text-center text-[13px] text-white/85">
                {zoomedImage.alt}
              </figcaption>
            ) : null}
          </figure>
        </div>
      ) : null}
    </>
  );
}
