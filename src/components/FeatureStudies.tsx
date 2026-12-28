"use client";

import { useMessages } from "./Messages";
import { ArrowUpRight, SquarePen } from "lucide-react";
import { useState } from "react";
import type { SiteLocale } from "@/lib/content";
import type { Messages } from "@/lib/messages";
import stops from "@/lib/demo-stops.json";
import { examples, type Example } from "@/lib/features";
import { DemoPlayer, EditorDialog } from "./Playback";

export function FeatureStudies({
  locale,
  studies,
  index,
}: Pick<Messages, "studies" | "index"> & {
  locale: SiteLocale;
}) {
  const [example, setExample] = useState<Example>();
  const m = useMessages();
  return (
    <>
      <nav className="feat-index" aria-label={m.ui.activities}>
        {examples.map((id, i) => (
          <a href={"#" + id} key={id}>
            <span>0{i + 1}</span>
            {index[i]}
          </a>
        ))}
      </nav>
      <div className="case-list">
        {examples.map((id, i) => (
          <CaseStudy
            key={id}
            id={id}
            study={studies[id]}
            locale={locale}
            number={i + 1}
            onTry={() => setExample(id)}
          />
        ))}
      </div>
      <EditorDialog locale={locale} example={example} onClose={() => setExample(undefined)} />
    </>
  );
}

function CaseStudy({
  id,
  study,
  number,
  locale,
  onTry,
}: {
  id: Example;
  study: Messages["studies"][Example];
  number: number;
  locale: SiteLocale;
  onTry: () => void;
}) {
  const [jump, setJump] = useState<{ seconds: number }>();
  const [current, setCurrent] = useState<number>();
  const [first, second, third] = stops[id];
  const m = useMessages();
  return (
    <section id={id} className="case">
      <div className="case-copy">
        <p className="eyebrow">
          0{number}
          <i />
          {study.category}
        </p>
        <h2>{study.title}</h2>
        <p>{study.context}</p>
        <ol aria-label={m.ui.step}>
          {study.steps.map((text, index) => (
            <li key={text}>
              <button
                className="step-link"
                type="button"
                aria-current={index === current ? "step" : undefined}
                onClick={() => setJump({ seconds: stops[id][index] })}
              >
                {text}
              </button>
            </li>
          ))}
        </ol>
        <button className="text-link" type="button" aria-haspopup="dialog" onClick={onTry}>
          <SquarePen size={16} />
          {m.ui.liveCase} <ArrowUpRight size={15} />
        </button>
      </div>
      <figure>
        <DemoPlayer
          id={id}
          label={study.title}
          locale={locale}
          jump={jump}
          onPosition={(time) => {
            setCurrent(time < (first + second) / 2 ? 0 : time < (second + third) / 2 ? 1 : 2);
          }}
        />
        <figcaption>{study.outcome}</figcaption>
      </figure>
    </section>
  );
}
