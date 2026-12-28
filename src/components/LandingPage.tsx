import type { ReactNode } from "react";
import { SiteFrame, type FrameProps } from "./SiteFrame";
import { HomePlayground } from "./Playback";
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
        <HomePlayground locale={locale}>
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
        </HomePlayground>

        {closing}
      </main>
    </SiteFrame>
  );
}
