"use client";
import { useMessages } from "./Messages";
import type { Messages } from "@/lib/messages";

import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ArrowRightIcon,
  CopyIcon,
  DownloadIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  XIcon,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PlatformLogo } from "./Platforms";
import { Mascot } from "./Mascot";
import { NewsletterForm } from "@/components/NewsletterForm";
import {
  readSiteAttribution,
  withDownloadAttribution,
  type SiteAttribution,
} from "@/lib/attribution";
import { DISCORD_URL, RELEASES_URL, mainSiteHref, sitePaths, type SiteLocale } from "@/lib/content";
import type {
  AssetKey,
  ReleaseAsset,
  ReleaseInfo,
} from "@/lib/releases";

type DetectedOs = "macos" | "linux" | "windows" | null;
type DesktopArch = "x64" | "arm64";

const DEVICE_STORAGE_KEY = "plinth.site.device";
const VALID_OS = new Set(["macos", "windows", "linux"]);
const VALID_RECOMMENDED_KEYS = new Set<AssetKey>([
  "macos-arm64",
  "macos-x64",
  "windows-exe",
  "windows-arm64-exe",
  "linux-appimage",
  "linux-arm64-appimage",
]);

interface CachedDeviceTarget {
  os: DetectedOs;
  arch: DesktopArch | null;
  assetKey: AssetKey | null;
  ua: string;
  verified: boolean;
}

let memoryTarget: CachedDeviceTarget | null = null;

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function readCachedTarget(): CachedDeviceTarget | null {
  if (typeof window === "undefined") return null;
  const ua = navigator.userAgent || "";
  if (memoryTarget && memoryTarget.ua === ua) return memoryTarget;
  try {
    const raw = localStorage.getItem(DEVICE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedDeviceTarget>;
    if (
      parsed &&
      parsed.ua === ua &&
      (parsed.os === null || (typeof parsed.os === "string" && VALID_OS.has(parsed.os))) &&
      (parsed.assetKey === null ||
        (typeof parsed.assetKey === "string" && VALID_RECOMMENDED_KEYS.has(parsed.assetKey)))
    ) {
      const target: CachedDeviceTarget = {
        os: parsed.os ?? null,
        arch: parsed.arch === "arm64" || parsed.arch === "x64" ? parsed.arch : null,
        assetKey: parsed.assetKey ?? null,
        ua,
        verified: Boolean(parsed.verified),
      };
      memoryTarget = target;
      return target;
    }
  } catch {
    // Ignore storage read/parse errors.
  }
  return null;
}

function writeCachedTarget(target: CachedDeviceTarget) {
  memoryTarget = target;
  try {
    localStorage.setItem(DEVICE_STORAGE_KEY, JSON.stringify(target));
  } catch {
    // Private browsing may block localStorage.
  }
  const root = document.documentElement;
  if (target.os) root.dataset.os = target.os;
  else delete root.dataset.os;
  if (target.assetKey) root.dataset.asset = target.assetKey;
  else delete root.dataset.asset;
}

function detectSyncTarget(): CachedDeviceTarget {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  if (typeof navigator === "undefined" || /iPhone|iPad|iPod|Android/i.test(ua)) {
    return { os: null, arch: null, assetKey: null, ua, verified: false };
  }
  const uaData = (navigator as Navigator & { userAgentData?: NavigatorUAData }).userAgentData;
  const platformHint = `${uaData?.platform ?? ""} ${navigator.platform ?? ""} ${ua}`;
  const isArm = /\b(?:aarch64|arm64)\b/i.test(platformHint);

  if (/Win/i.test(platformHint)) {
    const arch: DesktopArch = isArm ? "arm64" : "x64";
    return {
      os: "windows",
      arch,
      assetKey: arch === "arm64" ? "windows-arm64-exe" : "windows-exe",
      ua,
      verified: false,
    };
  }
  if (/Mac/i.test(platformHint)) {
    return {
      os: "macos",
      arch: "arm64",
      assetKey: "macos-arm64",
      ua,
      verified: false,
    };
  }
  if (/Linux|X11/i.test(platformHint)) {
    const arch: DesktopArch = isArm ? "arm64" : "x64";
    return {
      os: "linux",
      arch,
      assetKey: arch === "arm64" ? "linux-arm64-appimage" : "linux-appimage",
      ua,
      verified: false,
    };
  }
  return { os: null, arch: null, assetKey: null, ua, verified: false };
}

interface NavigatorUAData {
  platform?: string;
  mobile?: boolean;
  getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string; bitness?: string }>;
}

interface DownloadsClientProps {
  locale: SiteLocale;
  release: ReleaseInfo;
  children: React.ReactNode;
  changelogCopy: Messages["changelogPage"];
}

function detectMacArchitectureViaWebGL(): "arm" | "x86" | null {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") ?? canvas.getContext("experimental-webgl");
    if (!gl || !("getExtension" in gl)) return null;
    const webgl = gl as WebGLRenderingContext;
    const debugInfo = webgl.getExtension("WEBGL_debug_renderer_info");
    if (!debugInfo) return null;
    const renderer = String(webgl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? "");
    if (/Apple\s*M|Apple GPU/i.test(renderer)) return "arm";
    if (/Intel|AMD|Radeon/i.test(renderer)) return "x86";
    return null;
  } catch {
    return null;
  }
}

async function detectArchitectureHint(
  uaData: NavigatorUAData | undefined,
  platformHint: string,
): Promise<DesktopArch | null> {
  try {
    const highEntropy = await uaData?.getHighEntropyValues?.(["architecture", "bitness"]);
    if (highEntropy?.architecture === "arm" && highEntropy?.bitness !== "32") return "arm64";
    if (highEntropy?.architecture === "x86") return "x64";
  } catch {
    // Ignore userAgentData permission errors and fall back to platform/UA hints.
  }
  if (/\b(?:aarch64|arm64)\b/i.test(platformHint)) {
    return "arm64";
  }
  return null;
}

async function detectVisitorTarget(): Promise<{
  os: DetectedOs;
  arch: DesktopArch | null;
  assetKey: AssetKey | null;
}> {
  if (typeof navigator === "undefined") {
    return { os: null, arch: null, assetKey: null };
  }

  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod|Android/i.test(ua)) {
    return { os: null, arch: null, assetKey: null };
  }

  const uaData = (navigator as Navigator & { userAgentData?: NavigatorUAData }).userAgentData;
  const platformHint = `${uaData?.platform ?? ""} ${navigator.platform ?? ""} ${ua}`;
  const archHint = await detectArchitectureHint(uaData, platformHint);

  if (/Win/i.test(platformHint)) {
    const arch: DesktopArch = archHint ?? "x64";
    return {
      os: "windows",
      arch,
      assetKey: arch === "arm64" ? "windows-arm64-exe" : "windows-exe",
    };
  }

  if (/Mac/i.test(platformHint)) {
    if (archHint === "arm64") {
      return { os: "macos", arch: "arm64", assetKey: "macos-arm64" };
    }
    if (archHint === "x64") {
      return { os: "macos", arch: "x64", assetKey: "macos-x64" };
    }

    const webglArch = detectMacArchitectureViaWebGL();
    if (webglArch === "x86") {
      return { os: "macos", arch: "x64", assetKey: "macos-x64" };
    }
    return { os: "macos", arch: "arm64", assetKey: "macos-arm64" };
  }

  if (/Linux|X11/i.test(platformHint)) {
    const arch: DesktopArch = archHint ?? "x64";
    return {
      os: "linux",
      arch,
      assetKey: arch === "arm64" ? "linux-arm64-appimage" : "linux-appimage",
    };
  }

  return { os: null, arch: null, assetKey: null };
}

const QUARANTINE_CMD = "xattr -dr com.apple.quarantine /Applications/Plinth.app";

export function DownloadsClient({
  locale,
  release,
  children,
  changelogCopy,
}: DownloadsClientProps) {
  const m = useMessages();
  const g = m.ui.macGuide;
  const { docs } = sitePaths(locale);
  const macInstallDocHref = mainSiteHref(`${docs}/getting-started/install#macos`);
  const macGuideImageSrc =
    locale === "zh-CN"
      ? "/docs/assets/macos-open-anyway-zh.svg"
      : locale === "zh-TW"
        ? "/docs/assets/macos-open-anyway-zh-tw.svg"
        : "/docs/assets/macos-open-anyway-en.svg";

  const [detectedOs, setDetectedOs] = useState<DetectedOs>(null);
  const [recommendedKey, setRecommendedKey] = useState<AssetKey | null>(null);
  const [linuxArch, setLinuxArch] = useState<DesktopArch>("x64");
  const [windowsArch, setWindowsArch] = useState<DesktopArch>("x64");
  const [deviceReady, setDeviceReady] = useState(false);
  const [activeAsset, setActiveAsset] = useState<ReleaseAsset | null>(null);
  const [attribution, setAttribution] = useState<SiteAttribution | null>(null);
  const [macGuideOpen, setMacGuideOpen] = useState(false);
  const [commandCopied, setCommandCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setAttribution(readSiteAttribution());
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyCommand = async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(QUARANTINE_CMD);
      copied = true;
    } catch {
      try {
        const input = document.createElement("textarea");
        input.value = QUARANTINE_CMD;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        copied = document.execCommand("copy");
        document.body.removeChild(input);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCommandCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCommandCopied(false), 2000);
    }
  };

  useEffect(() => {
    function locateNotes() {
      const url = new URL(window.location.href);
      if (url.hash === "#release-notes") {
        url.hash = "releases";
        window.history.replaceState(window.history.state, "", url);
      }
      const archive = document.getElementById("releases");
      if (!archive) return;
      const target = document.getElementById(url.hash.slice(1));
      const entry = target?.closest(".cl-entry");
      if (entry) {
        const details = entry.querySelector("details");
        if (details) details.open = true;
      }
      if (target === archive || entry) target?.scrollIntoView();
    }
    locateNotes();
    window.addEventListener("hashchange", locateNotes);
    return () => window.removeEventListener("hashchange", locateNotes);
  }, []);

  const hasLinuxArm64 = Boolean(
    release.assets["linux-arm64-appimage"] ||
      release.assets["linux-arm64-deb"] ||
      release.assets["linux-arm64-rpm"],
  );
  const hasWindowsArm64 = Boolean(
    release.assets["windows-arm64-exe"] ||
      release.assets["windows-arm64-msi"] ||
      release.assets["windows-arm64-zip"],
  );
  const effectiveLinuxArch: DesktopArch = hasLinuxArm64 ? linuxArch : "x64";
  const effectiveWindowsArch: DesktopArch = hasWindowsArm64 ? windowsArch : "x64";
  const linuxArm64Unavailable = recommendedKey === "linux-arm64-appimage" && !hasLinuxArm64;
  const effectiveRecommendedKey: AssetKey | null = linuxArm64Unavailable
    ? null
    : recommendedKey === "windows-arm64-exe" && !hasWindowsArm64
      ? "windows-exe"
      : recommendedKey;

  useIsomorphicLayoutEffect(() => {
    let cancelled = false;
    const cached = readCachedTarget();
    const initial = cached ?? detectSyncTarget();
    setDetectedOs(initial.os);
    setRecommendedKey(initial.assetKey);
    if (initial.os === "linux" && initial.arch) setLinuxArch(initial.arch);
    if (initial.os === "windows" && initial.arch) setWindowsArch(initial.arch);
    setDeviceReady(true);

    if (initial.verified) {
      return;
    }

    detectVisitorTarget().then(({ os, arch, assetKey }) => {
      if (cancelled) return;
      const verified: CachedDeviceTarget = {
        os,
        arch,
        assetKey,
        ua: navigator.userAgent || "",
        verified: true,
      };
      writeCachedTarget(verified);
      if (os !== initial.os || assetKey !== initial.assetKey || arch !== initial.arch) {
        setDetectedOs(os);
        setRecommendedKey(assetKey);
        if (os === "linux" && arch) setLinuxArch(arch);
        if (os === "windows" && arch) setWindowsArch(arch);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const { assets } = release;
  const groups = [
    {
      os: "macos",
      name: "macOS",
      requirements: "macOS 11+",
      rows: [
        [assets["macos-arm64"], m.ui.apple, ".dmg"],
        [assets["macos-x64"], m.ui.intel, ".dmg"],
      ],
    },
    {
      os: "windows",
      name: "Windows",
      requirements: "Windows 10 1809+",
      arch: hasWindowsArm64 && effectiveWindowsArch,
      select: setWindowsArch,
      rows: [
        [
          effectiveWindowsArch === "arm64" ? assets["windows-arm64-exe"] : assets["windows-exe"],
          m.ui.installer,
          ".exe",
        ],
        [
          effectiveWindowsArch === "arm64" ? assets["windows-arm64-msi"] : assets["windows-msi"],
          m.ui.msi,
          ".msi",
        ],
        [
          effectiveWindowsArch === "arm64" ? assets["windows-arm64-zip"] : assets["windows-zip"],
          m.ui.portable,
          ".zip",
        ],
      ],
    },
    {
      os: "linux",
      name: "Linux",
      requirements: hasLinuxArm64 ? "glibc 2.28+" : "glibc 2.39+",
      arch: hasLinuxArm64 && effectiveLinuxArch,
      select: setLinuxArch,
      rows: [
        [
          effectiveLinuxArch === "arm64"
            ? assets["linux-arm64-appimage"]
            : assets["linux-appimage"],
          m.ui.universal,
          ".AppImage",
        ],
        [
          effectiveLinuxArch === "arm64" ? assets["linux-arm64-deb"] : assets["linux-deb"],
          "Debian / Ubuntu",
          ".deb",
        ],
        [
          effectiveLinuxArch === "arm64" ? assets["linux-arm64-rpm"] : assets["linux-rpm"],
          "Fedora / openSUSE",
          ".rpm",
        ],
        [
          effectiveLinuxArch === "arm64" ? assets["linux-arm64-arch"] : assets["linux-arch"],
          effectiveLinuxArch === "arm64" ? "Arch Linux ARM" : "Arch Linux",
          ".pkg.tar.zst",
        ],
      ],
    },
  ] as const;

  return (
    <main className="wrap downloads">
      <section className="dl-top">
        <header className="dl-head dl-head-bar">
          <div className="dl-head-copy">
            <p className="eyebrow">
              Plinth <i /> {m.ui.stable}
            </p>
            <div className="dl-title-row">
              <h1 className="dl-title">{m.ui.get}</h1>
              <span className="dl-ver-hero">v{release.version}</span>
            </div>
            <p className="dl-lead">
              {m.ui.downloadInfo}
            </p>
            <div className="dl-meta-row">
              {release.publishedAt && (
                <span>
                  {m.ui.releasedOn}{" "}
                  <time dateTime={release.publishedAt}>
                    {release.publishedAt.slice(0, 10)}
                  </time>
                </span>
              )}
              <a className="text-link" href="#releases">
                {changelogCopy.eyebrow} <ArrowRightIcon size={13} aria-hidden="true" />
              </a>
              <a
                className="text-link"
                href={release.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Releases <ArrowUpRightIcon size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        </header>

        <section
          id="packages"
          aria-label={m.ui.installers}
          data-device-ready={deviceReady ? "true" : undefined}
        >
          <div className="dl-os-grid">
            {groups.map((group) => (
              <div className="dl-os-card" id={group.os} key={group.os}>
                <div className="dl-os-head">
                  <div className="dl-os-title">
                    <h2>
                      <PlatformLogo os={group.os} />
                      <span>{group.name}</span>
                    </h2>
                    <p>
                      {group.requirements}
                      {"arch" in group && !group.arch && " · x86_64"}
                    </p>
                    <small
                      className="device-badge"
                      data-detected={
                        group.os === detectedOs && Boolean(effectiveRecommendedKey)
                          ? "true"
                          : undefined
                      }
                    >
                      {m.ui.device}
                    </small>
                  </div>
                  {"arch" in group && group.arch && (
                    <div
                      className="switch dl-arch-switch"
                      role="group"
                      aria-label={group.name + m.ui.arch}
                    >
                      {(["x64", "arm64"] as const).map((arch) => (
                        <button
                          key={arch}
                          type="button"
                          aria-pressed={group.arch === arch}
                          onClick={() => group.select(arch)}
                        >
                          {arch === "x64" ? "x86_64" : "ARM64"}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="dl-os-rows">
                  {group.rows.map(
                    ([asset, label, ext]) =>
                      asset && (
                        <a
                          className="installer"
                          key={asset.key}
                          data-asset={asset.key}
                          data-recommended={effectiveRecommendedKey === asset.key}
                          href={withDownloadAttribution(asset.url, attribution)}
                          download={asset.name}
                          onClick={() => {
                            setActiveAsset(asset);
                            if (asset.key.startsWith("macos-")) {
                              setMacGuideOpen(true);
                            }
                          }}
                        >
                          <span>{label}</span>
                          <code>
                            {ext}
                            {asset.sizeLabel && ` · ${asset.sizeLabel}`}
                          </code>
                          <DownloadIcon size={15} aria-hidden="true" />
                        </a>
                      ),
                  )}
                </div>
              </div>
            ))}
          </div>

          <section className="mac-guide" data-open={macGuideOpen ? "true" : undefined}>
            <div className="dl-packages-foot">
              <button
                type="button"
                className="mac-guide-toggle"
                aria-expanded={macGuideOpen}
                aria-controls="macos-first-launch-guide"
                onClick={() => setMacGuideOpen((open) => !open)}
              >
                <span className="mac-guide-badge" aria-hidden="true">
                  <ShieldAlertIcon size={14} />
                </span>
                <span>{g.toggle}</span>
                <ChevronDownIcon size={15} className="mac-guide-chevron" />
              </button>

              <div className="dl-packages-links">
                <a className="text-link" href={assets.sha256.url} download={assets.sha256.name}>
                  <ShieldCheckIcon size={14} aria-hidden="true" /> {m.ui.checksums}
                </a>
                <a
                  className="text-link"
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {m.ui.discord} <ArrowUpRightIcon size={13} aria-hidden="true" />
                </a>
              </div>
            </div>

            {macGuideOpen && (
              <div className="mac-guide-panel" id="macos-first-launch-guide">
                {activeAsset?.key.startsWith("macos-") && (
                  <div className="mac-guide-status" role="status">
                    <span className="mac-guide-dot" aria-hidden="true" />
                    <span>
                      {m.ui.requested}
                      <strong>{activeAsset.name}</strong>
                    </span>
                    <a href={activeAsset.url} download={activeAsset.name}>
                      {m.ui.retry}
                    </a>
                  </div>
                )}
                <div className="mac-guide-head">
                  <div>
                    <h3>{g.title}</h3>
                    <p>{g.reason}</p>
                  </div>
                  <button
                    type="button"
                    className="mac-guide-close"
                    aria-label={g.hide}
                    onClick={() => setMacGuideOpen(false)}
                  >
                    <XIcon size={15} />
                  </button>
                </div>
                <div className="mac-guide-body">
                  <ol className="mac-guide-steps">
                    <li>
                      <span className="mac-guide-num">1</span>
                      <div>
                        <strong>{g.step1Title}</strong>
                        <p>{g.step1Body}</p>
                      </div>
                    </li>
                    <li>
                      <span className="mac-guide-num">2</span>
                      <div>
                        <strong>{g.step2Title}</strong>
                        <p>{g.step2Body}</p>
                      </div>
                    </li>
                    <li>
                      <span className="mac-guide-num" data-accent="true">
                        3
                      </span>
                      <div>
                        <strong>{g.step3Title}</strong>
                        <p>{g.step3Body}</p>
                      </div>
                    </li>
                  </ol>
                  <figure className="mac-guide-figure">
                    <img
                      src={macGuideImageSrc}
                      alt={g.figureAlt}
                      width={860}
                      height={450}
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                </div>
                <div className="mac-guide-bottom">
                  <div className="mac-guide-fallback">
                    <strong>{g.damagedTitle}</strong>
                    <p>{g.damagedBody}</p>
                    <div className="mac-guide-cmd">
                      <span className="mac-guide-prompt" aria-hidden="true">
                        $
                      </span>
                      <code>{QUARANTINE_CMD}</code>
                      <button
                        type="button"
                        data-copied={commandCopied ? "true" : undefined}
                        onClick={handleCopyCommand}
                      >
                        {commandCopied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                        <span>{commandCopied ? g.copied : g.copy}</span>
                      </button>
                    </div>
                  </div>
                  <div className="mac-guide-foot">
                    <a className="text-link" href={macInstallDocHref}>
                      {g.fullDoc} <ArrowUpRightIcon size={15} />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </section>

          <div role="status" className="dl-status">
            {activeAsset && !(macGuideOpen && activeAsset.key.startsWith("macos-")) && (
              <p>
                {m.ui.requested}
                {activeAsset.name} ·{" "}
                <a href={activeAsset.url} download={activeAsset.name}>
                  {m.ui.retry}
                </a>
              </p>
            )}
          </div>
        </section>
      </section>

      {children}
      <section className="dl-subscribe-band" aria-label={m.ui.subscribe}>
        <div className="dl-subscribe-copy">
          <Mascot pose="gift" />
          <div>
            <h2>{m.ui.subscribe}</h2>
            <a
              className="text-link"
              href={RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {changelogCopy.allReleases} <ArrowUpRightIcon size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
        <NewsletterForm locale={locale} source="downloads" variant="card" />
      </section>
    </main>
  );
}
