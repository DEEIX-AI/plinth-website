import type { ComponentProps } from "react";
import {
  SegmentedControl as SegmentedControlPrimitive,
  SegmentedControlIndicator as SegmentedControlIndicatorPrimitive,
  SegmentedControlItem as SegmentedControlItemPrimitive,
} from "@ui-sdk/react/segmented-control";
import { cn } from "@/lib/utils";

export function SegmentedControl<T extends string = string>({
  className,
  ...props
}: Omit<ComponentProps<typeof SegmentedControlPrimitive<T>>, "className"> & {
  className?: string;
}) {
  return (
    <SegmentedControlPrimitive<T>
      className={cn(
        "relative inline-flex items-center gap-0.5 rounded-[7px] border border-border bg-secondary p-0.5 isolate",
        className,
      )}
      {...props}
    />
  );
}

export function SegmentedControlItem({
  className,
  ...props
}: Omit<ComponentProps<typeof SegmentedControlItemPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <SegmentedControlItemPrimitive
      className={cn(
        "relative z-10 inline-flex h-[23px] items-center justify-center rounded-[5px] border-0 bg-transparent px-1.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground cursor-pointer select-none transition-colors hover:text-foreground data-[checked]:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/35",
        className,
      )}
      {...props}
    />
  );
}

export function SegmentedControlIndicator({
  className,
  ...props
}: Omit<ComponentProps<typeof SegmentedControlIndicatorPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <SegmentedControlIndicatorPrimitive
      className={cn(
        "pointer-events-none rounded-[5px] bg-card shadow-[0_1px_2px_rgba(0,0,0,0.08)]",
        className,
      )}
      {...props}
    />
  );
}
