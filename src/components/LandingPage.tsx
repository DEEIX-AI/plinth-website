import type { ReactNode } from "react";
import { SiteFrame, type FrameProps } from "./SiteFrame";
import { Download } from "lucide-react";
import { sitePaths } from "@/lib/content";
import { ClosingLandscape } from "./ClosingLandscape";
import { ProductTour } from "./ProductTour";
import { TryEditorButton } from "./TryEditorButton";

interface Props extends FrameProps {
  scenes: string[];
  performanceLabels: { label: string; tryLong: string; demo: string };
  // Astro maps named child slots to these props at render time.
  children?: ReactNode;
  focus?: ReactNode;
  benchmarks?: ReactNode;
  method?: ReactNode;
  closing?: ReactNode;
}

// Keep the trial buttons in one React context. Astro supplies the static sections as slots.
export function LandingPage({
  locale,
  ui,
  scenes,
  performanceLabels,
  focus,
  benchmarks,
  method,
  closing,
}: Props) {
  return (
    <SiteFrame locale={locale} ui={ui} page="home">
      <main className="wrap">
        <ProductTour locale={locale} scenes={scenes} />

        {focus}

        <section className="chapter home-perf" id="performance">
          <p className="eyebrow">
            02 <i />
            {performanceLabels.label}
          </p>
          {benchmarks}
          <div className="home-perf-foot">
            {method}
            <div className="home-perf-actions">
              <TryEditorButton workspace="scroll" label={performanceLabels.tryLong} />
            </div>
          </div>
        </section>
        {closing}

        <section className="home-closing" id="resume">
          <ClosingLandscape />
          <h2>{ui.resume}</h2>
          <div className="actions">
            <TryEditorButton className="pill" workspace="journal" label={ui.live} />
            <a className="pill solid" href={sitePaths(locale).downloads}>
              <Download size={15} aria-hidden="true" />
              {ui.get}
            </a>
          </div>
        </section>
      </main>
    </SiteFrame>
  );
}
