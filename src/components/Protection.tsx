import "@/app/performance.css";
import { ArrowUpRight, FileCheck2, History, Split } from "lucide-react";
import { sitePaths, type SiteLocale } from "@/lib/content";
import type { Messages } from "@/lib/messages";
import { ConflictExample } from "./ConflictExample";

type ProtectionCopy = Messages["protection"];

export function ProtectionList({ copy }: { copy: ProtectionCopy }) {
  return (
    <div className="protection-list">
      {(
        [
          [Split, copy.conflict],
          [History, copy.history],
          [FileCheck2, copy.updates],
        ] as const
      ).map(([Icon, item]) => (
        <article key={item.title}>
          <Icon size={22} strokeWidth={1.65} aria-hidden />
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </article>
      ))}
    </div>
  );
}

export function ProtectionDemo({ locale, copy }: { locale: SiteLocale; copy: ProtectionCopy }) {
  return (
    <section className="gallery-group safe-editing" id="security">
      <h2>
        <span>07</span>
        {copy.label}
      </h2>
      <div className="conflict-layout">
        <div className="conflict-copy">
          <h3>{copy.scenario}</h3>
          <p>{copy.story}</p>
          <p>{copy.conflict.body}</p>
          <a href={sitePaths(locale).privacy + "#protection"} className="text-link">
            {copy.details} <ArrowUpRight size={16} />
          </a>
        </div>
        <ConflictExample copy={copy.example} />
      </div>
    </section>
  );
}
