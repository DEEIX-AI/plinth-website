import { SiteFrame, type FrameProps } from "./SiteFrame";
import type { ComponentProps } from "react";
import { DownloadsClient } from "./DownloadsClient";

export function DownloadsPage({
  ui,
  ...props
}: FrameProps & ComponentProps<typeof DownloadsClient>) {
  return (
    <SiteFrame locale={props.locale} ui={ui} page="downloads">
      <DownloadsClient {...props} />
    </SiteFrame>
  );
}
