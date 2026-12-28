import type { ComponentProps, ReactElement } from "react";
import {
  Tooltip as TooltipPrimitive,
  TooltipContent as TooltipContentPrimitive,
  TooltipTrigger as TooltipTriggerPrimitive,
} from "@ui-sdk/react/tooltip";
import { cn } from "@/lib/utils";

export const Tooltip = TooltipPrimitive;
export const TooltipTrigger = TooltipTriggerPrimitive;

export function TooltipContent({
  className,
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: Omit<ComponentProps<typeof TooltipContentPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <TooltipContentPrimitive
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      className={cn(
        "rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground shadow-md",
        className,
      )}
      {...props}
    />
  );
}

export function IconTooltip({
  label,
  side = "bottom",
  delay = 320,
  children,
}: {
  label: string;
  side?: "top" | "bottom" | "left" | "right";
  delay?: number;
  children: ReactElement;
}) {
  return (
    <Tooltip delay={delay}>
      <TooltipTrigger render={children} />
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  );
}
