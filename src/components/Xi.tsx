"use client";

import { useMessages } from "./Messages";
import { useEffect, useRef } from "react";

// The same contours as public/mark.svg. Keep the lower stroke anchored as Xi
// looks around. Only the pupils, upper stroke and drop need independent motion.
export function Xi({ className }: { className: string }) {
  const m = useMessages();
  const button = useRef<HTMLButtonElement>(null);
  const lid = useRef<SVGPathElement>(null);
  const drop = useRef<SVGPathElement>(null);
  const eyes = useRef<SVGGElement>(null);

  useEffect(() => {
    const root = button.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let active = false;
    let gaze: "rest" | "glance" | "pointer" = "rest";
    let blinkTimer = 0;
    let glanceTimer = 0;
    let frame = 0;
    let motions: Animation[] = [];

    function look(x: number, y: number, lift: number) {
      root.style.setProperty("--xi-x", String(x));
      root.style.setProperty("--xi-y", String(y));
      root.style.setProperty("--xi-lift", String(lift));
    }

    function resetGaze() {
      cancelAnimationFrame(frame);
      if (gaze === "rest") return;
      gaze = "rest";
      root.style.removeProperty("--xi-x");
      root.style.removeProperty("--xi-y");
      root.style.removeProperty("--xi-lift");
    }

    function track(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = root.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.6;
        const y = (event.clientY - rect.top) / rect.height - 0.52;
        const distance = Math.hypot(x, y);
        if (distance > 2.5) {
          if (gaze === "pointer") resetGaze();
          return;
        }
        const lift = Math.min(1, (2.5 - distance) / 1.6);
        const scale = lift / Math.max(distance, 0.34);
        gaze = "pointer";
        look(x * scale, y * scale, lift);
      });
    }

    function play(hello: boolean) {
      window.clearTimeout(blinkTimer);
      motions.forEach((m) => m.cancel());
      const timing = { duration: hello ? 660 : 200, easing: "ease-in-out" };
      const lift = (y: number) => `translateY(${y}px)`;
      motions = [
        lid.current!.animate(
          {
            transform: (hello ? [0, 43, -36, -29, 6, 0] : [0, 22, 0]).map(lift),
          },
          timing,
        ),
        eyes.current!.animate(
          {
            transform: hello
              ? [
                  "none",
                  "translate(-42px, 20px) scaleY(0)",
                  "translate(14px, -43px) scaleY(1.14)",
                  "translateY(-11px)",
                  "translateY(6px)",
                  "none",
                ]
              : ["scaleY(1)", "scaleY(0)", "scaleY(1)"],
          },
          timing,
        ),
        drop.current!.animate(
          {
            transform: (hello ? [0, 37, -66, -46, 15, -5, 0] : [0, 10, 0]).map(lift),
          },
          { ...timing, duration: timing.duration + (hello ? 120 : 60) },
        ),
      ];
      blinkTimer = window.setTimeout(() => play(false), hello ? 2300 : 3600 + Math.random() * 2600);
    }

    function greet() {
      if (!active) return;
      window.clearTimeout(glanceTimer);
      if (gaze === "glance") resetGaze();
      play(true);
      // Glance down at the headline once. A nearby pointer always takes priority.
      glanceTimer = window.setTimeout(() => {
        if (gaze !== "rest") return;
        gaze = "glance";
        look(-0.85, 0.5, 0.65);
        glanceTimer = window.setTimeout(() => {
          if (gaze === "glance") resetGaze();
        }, 1700);
      }, 1200);
    }

    function sync() {
      const enabled = visible && !document.hidden && !reduced.matches;
      root.disabled = reduced.matches;
      if (active === enabled) return;
      active = enabled;
      if (active) {
        window.addEventListener("pointermove", track, { passive: true });
        document.documentElement.addEventListener("pointerleave", resetGaze);
        greet();
      } else {
        window.clearTimeout(blinkTimer);
        window.clearTimeout(glanceTimer);
        window.removeEventListener("pointermove", track);
        document.documentElement.removeEventListener("pointerleave", resetGaze);
        motions.forEach((m) => m.cancel());
        resetGaze();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(root);
    root.addEventListener("click", greet);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      root.removeEventListener("click", greet);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      visible = false;
      sync();
    };
  }, []);

  return (
    <button
      ref={button}
      type="button"
      aria-label={m.ui.greet}
      className={`shrink-0 cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4C50FA] disabled:cursor-default ${className}`}
    >
      <svg aria-hidden="true" viewBox="128 69 768 768" className="block size-full overflow-visible">
        <g
          className="motion-safe:transition-transform"
          style={{
            transformOrigin: "520px 716px",
            transform: "rotate(calc(var(--xi-x, 0) * 7deg))",
          }}
        >
          <path fill="#14122E" d="M241 411 739 297Q777 366 778 510L729 629 257 666Z" />
          <g
            className="motion-safe:transition-transform"
            style={{
              transform: "translateY(calc(var(--xi-lift, 0) * -34px))",
            }}
          >
            <path
              ref={lid}
              fill="#4C50FA"
              d="M175 485C159 387 234 324 370 305C524 283 591 177 724 227C826 265 871 427 726 418C524 396 436 550 256 545Q187 543 175 485Z"
            />
            <path
              ref={drop}
              fill="#FF7631"
              d="M285 251C227 242 224 162 284 158C330 156 374 224 350 244Q342 254 285 251Z"
            />
          </g>
          <g transform="translate(593 482) rotate(-11) scale(1.13)">
            <g
              className="motion-safe:transition-transform"
              style={{
                transform:
                  "translate(calc(var(--xi-x, 0) * 50px - var(--xi-lift, 0) * 23px), calc(var(--xi-y, 0) * 19px - var(--xi-lift, 0) * 24px))",
              }}
            >
              <g ref={eyes}>
                {[-62, 62].map((x) => (
                  <g key={x} transform={`translate(${x} 0) rotate(6)`}>
                    <ellipse rx="57" ry="85" fill="#FFFBEB" />
                    <g
                      className="motion-safe:transition-transform motion-safe:duration-75"
                      style={{
                        transform:
                          "translate(calc(var(--xi-x, 0) * 21px - var(--xi-lift, 0) * 16px), calc(var(--xi-y, 0) * 26px + var(--xi-lift, 0) * 8px))",
                      }}
                    >
                      <ellipse cx="16" cy="-8" rx="32" ry="54" fill="#170E20" />
                      <circle cx="9" cy="-37" r="10" fill="#FFFDF8" />
                    </g>
                  </g>
                ))}
              </g>
            </g>
          </g>
          <path
            fill="#402AEF"
            d="M203 686Q166 551 310 562C567 590 662 424 793 465C882 493 872 638 777 708Q703 763 572 762C456 761 276 843 203 686Z"
          />
        </g>
      </svg>
    </button>
  );
}
