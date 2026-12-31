"use client";

import { useMessages } from "./Messages";
import { sourceLocale } from "@/lib/languages";
import { X } from "lucide-react";
import {
  createContext,
  lazy,
  Suspense,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  type RefObject,
} from "react";
import type { SiteLocale } from "@/lib/content";
import { type Example, type Workspace } from "@/lib/features";
import { useSiteDark } from "@/lib/use-site-dark";

const Editor = lazy(() => import("./HeroPlinthWasm").then((m) => ({ default: m.HeroPlinthWasm })));

export function mediaPath(locale: SiteLocale, id: Example, dark = false) {
  return "/actions/" + (sourceLocale(locale) === "zh-CN" ? "zh" : "en") + (dark ? "-dark/" : "/") + id;
}

export function usePlayback(target: RefObject<HTMLElement | null>) {
  const [enabled, setEnabled] = useState<boolean>();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const sync = () => setEnabled(!motion.matches && !connection?.saveData);
    sync();
    motion.addEventListener("change", sync);
    let inView = false;
    const update = () =>
      setVisible(inView && !document.hidden && !document.querySelector("dialog[open]"));
    const modal = new MutationObserver(update);
    modal.observe(document.body, { attributes: true, attributeFilter: ["open"], subtree: true });
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.2;
        update();
      },
      { threshold: 0.2 },
    );
    observer.observe(target.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      modal.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", sync);
    };
  }, [target]);
  return { ready: enabled !== undefined, enabled: enabled ?? false, setEnabled, visible };
}

// Both trial buttons share one WASM editor, even when other sections separate them.
export const HomeEditor = createContext<((example: Workspace) => void) | null>(null);

export function HomePlayground({ locale, children }: { locale: SiteLocale; children: ReactNode }) {
  const [example, setExample] = useState<Workspace>();
  return (
    <HomeEditor.Provider value={setExample}>
      {children}
      <EditorDialog locale={locale} example={example} onClose={() => setExample(undefined)} />
    </HomeEditor.Provider>
  );
}

export function EditorDialog({
  locale,
  example,
  onClose,
}: {
  locale: SiteLocale;
  example?: Workspace;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = useId();
  const description = useId();
  const m = useMessages();
  const [last, setLast] = useState<Workspace>();
  const workspace = example ?? last;
  useEffect(() => {
    if (example) {
      setLast(example);
      ref.current?.showModal();
    }
  }, [example]);
  return (
    <dialog
      className="playground"
      ref={ref}
      onClose={onClose}
      aria-labelledby={title}
      aria-describedby={description}
    >
      <div className="playground-bar">
        <div>
          <strong id={title}>{m.ui.liveTitle}</strong>
          <span id={description}>{m.ui.temporary}</span>
        </div>
        <button
          type="button"
          className="round"
          onClick={() => ref.current?.close()}
          aria-label={m.ui.closeEditor}
        >
          <X size={18} />
        </button>
      </div>
      <ul className="playground-hints" aria-label={m.ui.liveTitle}>
        {m.ui.liveHints.map((hint, idx) => (
          <li key={idx}>{hint}</li>
        ))}
      </ul>
      <div className="playground-viewport">
        {workspace && (
          <Suspense fallback={null}>
            <Editor key={workspace} example={workspace} locale={locale} active={!!example} />
          </Suspense>
        )}
        <span role="status">{m.ui.loading}</span>
      </div>
    </dialog>
  );
}

export function DemoPlayer({
  locale,
  id,
  label,
  requested = false,
  jump,
  onPosition,
}: {
  locale: SiteLocale;
  id: Example;
  label: string;
  requested?: boolean;
  jump?: { seconds: number };
  onPosition?: (seconds: number) => void;
}) {
  // The video is replaced on theme changes. Keep observing the stable frame.
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { visible, enabled, setEnabled } = usePlayback(frame);
  const [nearby, setNearby] = useState(false);
  const dark = useSiteDark();
  const path = mediaPath(locale, id, dark);
  // preload="none" defers the clip but browsers still fetch every poster.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNearby(true);
        observer.disconnect();
      },
      { rootMargin: "320px 0px" },
    );
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  // A deliberate play action can also start the clip with reduced motion enabled.
  useEffect(() => {
    if (requested) setEnabled(true);
  }, [requested, setEnabled]);

  useEffect(() => {
    if (!jump) return;
    const v = video.current!;
    const seek = () => {
      v.currentTime = jump.seconds;
    };
    if (v.readyState >= 1) seek();
    else {
      v.addEventListener("loadedmetadata", seek, { once: true });
      if (v.paused) v.load();
    }
    const rect = v.getBoundingClientRect();
    if (rect.top < 64 || rect.bottom > window.innerHeight - 40)
      v.scrollIntoView({ block: "center" });
    return () => v.removeEventListener("loadedmetadata", seek);
  }, [jump]);

  useEffect(() => {
    const v = video.current!;
    if (enabled && visible)
      v.play().catch((error) => {
        if (error.name !== "AbortError") setEnabled(false);
      });
    else v.pause();
  }, [visible, enabled, path, setEnabled]);

  return (
    <div className="demo-frame" ref={frame}>
      <noscript>
        <img src={path + ".webp"} alt={label} width={1120} height={840} loading="lazy" />
      </noscript>
      <video
        key={`${id}-${dark ? "dark" : "light"}`}
        muted
        loop
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        ref={video}
        src={path + ".mp4"}
        poster={nearby || jump || requested ? path + ".webp" : undefined}
        preload="none"
        width={1120}
        height={840}
        aria-label={label}
        onTimeUpdate={onPosition && ((e) => onPosition(e.currentTarget.currentTime))}
      />
    </div>
  );
}
