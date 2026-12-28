import type { ComponentProps } from "react";
import {
  Collapsible as CollapsiblePrimitive,
  CollapsiblePanel as CollapsiblePanelPrimitive,
  CollapsibleTrigger as CollapsibleTriggerPrimitive,
} from "@ui-sdk/react/collapsible";
import { cn } from "@/lib/utils";

export function Collapsible({
  className,
  ...props
}: Omit<ComponentProps<typeof CollapsiblePrimitive>, "className"> & {
  className?: string;
}) {
  return <CollapsiblePrimitive className={cn("w-full", className)} {...props} />;
}

export function CollapsibleTrigger({
  className,
  ...props
}: Omit<ComponentProps<typeof CollapsibleTriggerPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <CollapsibleTriggerPrimitive
      className={cn(
        "flex w-full items-center justify-between bg-transparent border-0 px-3 py-2.5 text-left text-xs font-semibold text-foreground cursor-pointer transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/35",
        className,
      )}
      {...props}
    />
  );
}

export function CollapsiblePanel({
  className,
  ...props
}: Omit<ComponentProps<typeof CollapsiblePanelPrimitive>, "className"> & {
  className?: string;
}) {
  return <CollapsiblePanelPrimitive className={cn(className)} {...props} />;
}
