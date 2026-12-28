"use client";

import { useState } from "react";
import { CheckCircle2, CircleAlert, Columns2, RotateCcw } from "lucide-react";
import { FileIcon } from "./FeatureGallery";
import type { Messages } from "@/lib/messages";

const stages = ["conflict", "compare", "saved"] as const;
const markers = [CircleAlert, Columns2, CheckCircle2];
const files = ["Launch.md", "Launch.conflict-20261219-092715.md"];

export function ConflictExample({ copy: m }: { copy: Messages["protection"]["example"] }) {
  const [step, setStep] = useState(0);
  const Marker = markers[step];
  const saved = step === 2;
  return (
    <div className="conflict-demo grain" data-stage={stages[step]}>
      <div className="conflict-paper">
        <div aria-live="polite" aria-atomic="true">
          <div className="conflict-heading">
            <Marker size={19} aria-hidden />
            <strong>{m.titles[step]}</strong>
          </div>
          {step === 0 ? (
            <div className="pending-note">
              <div>
                <FileIcon type="md" /> {files[0]}
              </div>
              <strong>{m.event}</strong>
              <span>
                {m.time} <b>10:30</b>
              </span>
            </div>
          ) : (
            <div className="conflict-rows" key={step}>
              {files.map((file, i) => (
                <div key={file}>
                  <span>
                    {saved ? (
                      <>
                        <FileIcon type="md" />
                        {file}
                      </>
                    ) : (
                      m.sides[i]
                    )}
                  </span>
                  <div>
                    {m.time} <b>{i === 0 ? "09:30" : "10:30"}</b>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="conflict-footer">
          <span>{m.demo}</span>
          <button
            type="button"
            className="pill"
            onClick={() => setStep((step + 1) % stages.length)}
          >
            {saved && <RotateCcw size={14} aria-hidden />}
            {m.actions[step]}
          </button>
        </div>
      </div>
    </div>
  );
}
