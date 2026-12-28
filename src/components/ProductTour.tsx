"use client";

import { useMessages } from "./Messages";
import { sourceLocale } from "@/lib/languages";
import {
  ArrowDownToLine,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SquarePen,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { type CSSProperties, useCallback, useContext, useEffect, useRef, useState } from "react";
import { sitePaths, type SiteLocale } from "@/lib/content";
import { Platforms } from "./Platforms";
import { HomeEditor, usePlayback } from "./Playback";
import { useSiteDark } from "@/lib/use-site-dark";
import { hasCompactVideo, scenes } from "@/lib/tour-media";

export function ProductTour({ locale, scenes: labels }: { locale: SiteLocale; scenes: string[] }) {
  const m = useMessages();
  const zh = sourceLocale(locale) === "zh-CN";
  const [scene, setScene] = useState(0);
  const openEditor = useContext(HomeEditor);
  const tour = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const [compact, setCompact] = useState(false);
  const [original, setOriginal] = useState(false);
  const [resume, setResume] = useState<{ path: string; time: number; poster: string }>();
  const progress = useRef<HTMLElement>(null);
  const { ready, enabled, visible, setEnabled } = usePlayback(tour);
  const [manual, setManual] = useState(false);
  const [heading, secondLine] = m.ui.heading.split("\n");
  const dark = useSiteDark();
  const id = scenes[scene];
  const name = labels[scene];
  const base = "/overview/" + (zh ? "zh" : "en");
  const path = base + (dark ? "-dark/" : "/") + id;
  const smallVideo = compact && !original && hasCompactVideo(id);
  const movie = path + (smallVideo ? ".compact.mp4" : ".mp4");
  const restoring = resume?.path === path ? resume : undefined;
  const play = enabled && visible;

  useEffect(() => {
    // Use the same viewport and pixel-density decision as the pre-hydration poster.
    const frame = view.current!;
    setCompact(getComputedStyle(frame).getPropertyValue("--compact-tour").trim() === "1");
  }, []);

  const upgradeToOriginal = useCallback(() => {
    if (!compact || original) return;
    const v = video.current!;
    if (smallVideo && v.readyState >= 2 && v.currentTime > 0 && !v.ended) {
      // Hold the visible frame while the full-resolution clip seeks to the same time.
      const canvas = document.createElement("canvas");
      canvas.width = v.videoWidth;
      canvas.height = v.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.drawImage(v, 0, 0);
      setResume({ path, time: v.currentTime, poster: ctx ? canvas.toDataURL("image/webp") : "" });
    } else if (!v.currentTime) {
      // If playback never started, enlarge the still without fetching the movie.
      setCompact(false);
    }
    setOriginal(true);
  }, [compact, original, smallVideo, path]);

  useEffect(() => {
    if (!compact || original) return;
    // Only upgrade. Shrinking a window should never restart a playing clip.
    const resize = () => {
      if (video.current && video.current.clientWidth * window.devicePixelRatio > 1344) {
        upgradeToOriginal();
      }
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [compact, original, upgradeToOriginal]);

  useEffect(() => {
    const v = video.current!;
    if (!play) {
      v.pause();
      return;
    }
    let cancelled = false;
    v.play().catch((error) => {
      if (cancelled || error.name === "AbortError") return;
      if (smallVideo && (v.error || error.name === "NotSupportedError")) setOriginal(true);
      else setEnabled(false);
    });
    return () => {
      cancelled = true;
    };
  }, [movie, smallVideo, play, setEnabled]);
  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === tour.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  useEffect(() => {
    if (zoomed) {
      // Start at the left margin of the note. The tree is still reachable by panning.
      const frame = view.current!;
      frame.scrollLeft = frame.scrollWidth * 0.26;
    }
  }, [zoomed]);
  function choose(index: number) {
    setZoomed(false);
    setResume(undefined);
    if (index === scene) video.current!.currentTime = 0;
    setScene(index);
    setManual(true);
    setEnabled(true);
  }
  function toggle() {
    setManual(false);
    setEnabled(!enabled);
  }
  function expand() {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    upgradeToOriginal();
    if (tour.current?.requestFullscreen) {
      void tour.current.requestFullscreen().catch(() => setZoomed(true));
    } else setZoomed(true);
  }
  function zoom() {
    if (!zoomed) {
      setEnabled(false);
      upgradeToOriginal();
    }
    setZoomed(!zoomed);
  }
  const playLabel = enabled ? m.ui.pause : m.ui.play;
  return (
    <section className="product-hero" aria-labelledby="product-title">
      <div className="intro">
        <div>
          <h1 id="product-title">
            {heading}
            {secondLine && (
              <>
                {" "}
                <span>{secondLine}</span>
              </>
            )}
          </h1>
          <p>{m.ui.lead}</p>
        </div>
        <div className="intro-links">
          <div className="actions">
            <a href={sitePaths(locale).downloads} className="pill solid">
              <ArrowDownToLine size={16} />
              <span className="product-name">{m.ui.get}</span>
              <span className="download-short">{m.ui.download}</span>
            </a>
            <button
              className="pill try-editor"
              type="button"
              aria-haspopup="dialog"
              onClick={() => openEditor?.(id)}
            >
              <SquarePen size={15} strokeWidth={1.8} aria-hidden="true" />
              {m.ui.live}
            </button>
          </div>
          <Platforms locale={locale} />
        </div>
      </div>
      <section
        id="showcase"
        className="tour"
        ref={tour}
        aria-label={m.ui.tourTitle}
        data-playing={play}
      >
        <div ref={view} className="workspace-view" data-zoomed={zoomed}>
          <video
            key={`${id}-${dark ? "dark" : "light"}`}
            ref={video}
            width={2240}
            height={1680}
            muted
            playsInline
            poster={
              ready ? restoring?.poster || path + (compact ? ".compact.webp" : ".webp") : undefined
            }
            style={
              ready
                ? undefined
                : ({
                    "--poster-light": `url(${base}/${id}.webp)`,
                    "--poster-dark": `url(${base}-dark/${id}.webp)`,
                    "--compact-light": `url(${base}/${id}.compact.webp)`,
                    "--compact-dark": `url(${base}-dark/${id}.compact.webp)`,
                  } as CSSProperties)
            }
            src={movie}
            className="desk"
            data-scene={id}
            preload={restoring ? "auto" : "none"}
            onLoadedMetadata={(e) => {
              if (restoring) e.currentTarget.currentTime = restoring.time;
            }}
            onSeeked={() => {
              if (restoring) setResume(undefined);
            }}
            aria-label={"Plinth · " + name}
            onClick={toggle}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration && progress.current)
                progress.current.style.transform = "scaleX(" + v.currentTime / v.duration + ")";
            }}
            onEnded={() => {
              if (manual) setEnabled(false);
              else setScene((current) => (current + 1) % scenes.length);
            }}
            onError={() => {
              if (smallVideo) setOriginal(true);
              else setEnabled(false);
            }}
          />
        </div>
        <div className="tour-bar">
          <button type="button" onClick={toggle} aria-label={playLabel}>
            {enabled ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          </button>
          <div className="scene-options">
            {scenes.map((item, i) => (
              <button key={item} type="button" aria-pressed={scene === i} onClick={() => choose(i)}>
                {labels[i]}
                {scene === i && <i ref={progress} />}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="tour-zoom"
            onClick={zoom}
            aria-label={zoomed ? m.ui.shrink : m.ui.zoom}
          >
            {zoomed ? <ZoomOut /> : <ZoomIn />}
          </button>
          <button
            type="button"
            className="tour-expand"
            onClick={expand}
            aria-label={fullscreen ? m.ui.exitFull : m.ui.full}
          >
            {fullscreen ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
      </section>
    </section>
  );
}
