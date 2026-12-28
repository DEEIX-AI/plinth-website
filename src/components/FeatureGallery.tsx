"use client";

import "@/app/gallery.css";
import { useMessages } from "./Messages";
import type { Messages } from "@/lib/messages";
import { sourceLocale } from "@/lib/languages";
import { useRef, useState } from "react";
import { ArrowLeftRight, Check, ZoomIn, X } from "lucide-react";
import { categories, type Tool } from "@/lib/gallery";
import { type SiteLocale } from "@/lib/content";
import { useSiteDark } from "@/lib/use-site-dark";

export function FileIcon({ type }: { type: "folder" | "md" | "csv" | "json" }) {
  return (
    <img
      className="file-icon"
      alt=""
      width={16}
      height={16}
      src={"/details/icons/" + type + ".png"}
    />
  );
}

export function FragmentImage({
  locale,
  name,
  position = "",
}: {
  locale: SiteLocale;
  name: string;
  position?: string;
}) {
  const dark = useSiteDark();
  return (
    <img
      alt=""
      className={"fragment " + name + " " + position}
      loading="lazy"
      src={
        "/details/" +
        (sourceLocale(locale) === "zh-CN" ? "zh" : "en") +
        (dark ? "-dark/" : "/") +
        name +
        ".webp"
      }
    />
  );
}

function Artwork({ id, locale }: { id: Tool; locale: SiteLocale }) {
  const isSampleChinese = sourceLocale(locale) === "zh-CN";
  const img = (name: string, position: string) => (
    <FragmentImage name={name} position={position} locale={locale} />
  );
  const keys = (...labels: string[]) => (
    <span className="caps">
      {labels.map((label) => (
        <kbd key={label}>{label}</kbd>
      ))}
    </span>
  );
  const copy = isSampleChinese
    ? [
        "山屋的灯",
        "小隙走完最后一段山路，收起地图。",
        "雾散了。对岸亮了一盏灯，几秒后，湖里也亮了一盏。",
        "小隙在日记里把「终于到了」划掉，改成了「明天再走」。",
      ]
    : [
        "The cabin light",
        "At the end of the trail, Xi folded the map.",
        "A light came on across the water. A moment later, another appeared in the lake.",
        "Xi crossed out “We made it” and wrote “One more day.”",
      ];
  switch (id) {
    case "format":
      return (
        <>
          <span className="mini-paper type-sample">
            <strong>{copy[0]}</strong>
            <span>{copy[2]}</span>
            <em>{isSampleChinese ? "湖畔的第二夜" : "A second night by the lake"}</em>
          </span>
          <span className="mini-paper raw-sample">
            <b># {copy[0]}</b>
            <span>{copy[2]}</span>
            <em>&gt; {isSampleChinese ? "湖畔的第二夜" : "A second night by the lake"}</em>
          </span>
          {keys("⌘", "/")}
        </>
      );
    case "focus":
      return (
        <>
          <span className="mini-paper focus-sample">
            <strong>{copy[0]}</strong>
            <span>{copy[1]}</span>
            <span>
              {copy[2]}
              <i />
            </span>
            <span>{copy[3]}</span>
          </span>
          {keys("F8")}
        </>
      );
    case "tasks":
      return (
        <>
          {img("tasks", "swap-a")}
          {img("done", "swap-b")}
          <span className="task-glyph">
            <Check />
          </span>
        </>
      );
    case "open":
      return (
        <>
          {img("tree", "behind")}
          {img("open", "front")}
          {keys("⌘", "P")}
        </>
      );
    case "quote":
      return (
        <>
          {img("quote", "behind")}
          {img("find", "front")}
          {keys("⌘", "F")}
        </>
      );
    case "props":
      return (
        <>
          {img("yaml", "behind")}
          {img("props", "front")}
        </>
      );
    case "flow":
      return (
        <>
          <span className="mini-paper definition">
            <b>graph LR</b>
            <span>
              A[{isSampleChinese ? "提交导出" : "Export"}] --&gt; B[
              {isSampleChinese ? "队列" : "Queue"}]
            </span>
            <span>B --&gt; C[{isSampleChinese ? "加载插图" : "Fetch image"}]</span>
            <span>C --&gt;|{isSampleChinese ? "超时" : "Timeout"}| B</span>
            <span>
              C --&gt;|{isSampleChinese ? "成功" : "OK"}| D[
              {isSampleChinese ? "写入 PDF" : "Write PDF"}]
            </span>
          </span>
          {img("flow", "front")}
        </>
      );
    case "math":
      return (
        <>
          {img("tex", "behind")}
          {img("math", "front")}
          {keys("⌘", "/")}
        </>
      );
    case "code":
      return (
        <>
          {img("code", "behind")}
          {img("query", "front")}
        </>
      );
    case "sheet":
      return (
        <>
          {img("csv", "swap-a")}
          {img("delta", "swap-b")}
          <span className="grid-focus" />
        </>
      );
    case "split":
      return (
        <>
          {img("wave", "behind")}
          {img("bands", "front")}
        </>
      );
    case "nodes":
      return (
        <>
          {img("json", "behind")}
          {img("nodes", "front")}
        </>
      );
    case "folder":
      return (
        <>
          <span className="mini-paper file-list">
            <b>
              <FileIcon type="folder" />
              {isSampleChinese ? "小隙的旅行箱" : "Xi’s suitcase"}
            </b>
            <span>
              <FileIcon type="md" />
              {isSampleChinese ? "山屋的灯.md" : "Cabin lights.md"}
            </span>
            <span>
              <FileIcon type="csv" />
              {isSampleChinese ? "路线清单.csv" : "Route plan.csv"}
            </span>
            <span>
              <FileIcon type="folder" />
              .assets
            </span>
          </span>
          <span className="photo-stack">
            <img src="/studio/lake.webp" loading="lazy" alt="" />
            lake.webp
          </span>
        </>
      );
    case "styles":
      return (
        <span className="mini-paper theme-sample">
          <strong>{copy[0]}</strong>
          <span>{copy[2]}</span>
          <span>{copy[3]}</span>
          <i>Aa　文</i>
        </span>
      );
    case "export":
      return (
        <span className="export-fan">
          {["PDF", "HTML", "PNG", "MD"].map((ext) => (
            <span key={ext}>
              <i />
              <i />
              <i />
              <b>{ext}</b>
            </span>
          ))}
        </span>
      );
  }
}

export function ToolCard({
  id,
  locale,
  copy,
}: {
  id: Tool;
  locale: SiteLocale;
  copy: Messages["tools"][Tool];
}) {
  const m = useMessages();
  const [changed, setChanged] = useState(false);
  const [title, caption, forward, back] = copy;
  const modal = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const zoomLabel = m.ui.enlarge + " · " + title;
  const preview = (
    <button
      type="button"
      aria-label={title + " · " + (changed ? back : forward)}
      aria-pressed={changed}
      data-art={id}
      className="tool-art grain"
      onClick={() => setChanged(!changed)}
    >
      <span aria-hidden="true" className="objects">
        <Artwork id={id} locale={locale} />
      </span>
      <span className="tool-toggle">
        <ArrowLeftRight size={13} />
        {changed ? back : forward}
      </span>
    </button>
  );
  return (
    <article className="tool-card">
      {preview}
      <div className="tool-title">
        <h3>{title}</h3>
        <button
          type="button"
          aria-label={zoomLabel}
          title={zoomLabel}
          className="zoom-tool"
          onClick={() => {
            setExpanded(true);
            modal.current?.showModal();
          }}
        >
          <ZoomIn size={17} />
        </button>
      </div>
      <p>{caption}</p>
      <dialog
        className="detail-view"
        aria-label={title}
        ref={modal}
        onClose={() => setExpanded(false)}
        onClick={(e) => {
          if (e.currentTarget === e.target) modal.current?.close();
        }}
      >
        <div>
          <header>
            <strong>{title}</strong>
            <button
              type="button"
              className="round"
              aria-label={m.ui.close}
              onClick={() => modal.current?.close()}
            >
              <X size={17} />
            </button>
          </header>
          {expanded && preview}
          <p>{caption}</p>
        </div>
      </dialog>
    </article>
  );
}

export function FeatureGallery({
  locale,
  groups,
  tools,
  performanceLabel,
  protectionLabel,
}: Pick<Messages, "groups" | "tools"> & {
  locale: SiteLocale;
  performanceLabel: string;
  protectionLabel: string;
}) {
  const m = useMessages();
  return (
    <>
      <nav className="feature-index" aria-label={m.ui.groups}>
        {categories.map(([id]) => (
          <a key={id} href={"#" + id}>
            {groups[id]}
          </a>
        ))}
        <a href="#performance">{performanceLabel}</a>
        <a href="#security">{protectionLabel}</a>
      </nav>
      {categories.map(([id, items], i) => (
        <section id={id} className="gallery-group" key={id}>
          <h2>
            <span>0{i + 1}</span>
            {groups[id]}
          </h2>
          <div className="tool-grid">
            {items.map((tool) => (
              <ToolCard id={tool} locale={locale} copy={tools[tool]} key={tool} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
