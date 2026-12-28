import {
  Slider as SliderPrimitive,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider";
import { cn } from "@/lib/utils";

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  onValueCommit,
  "aria-label": ariaLabel,
  className,
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onValueChange: (value: number) => void;
  onValueCommit?: (value: number) => void;
  "aria-label"?: string;
  className?: string;
}) {
  return (
    <SliderPrimitive
      value={value}
      min={min}
      max={max}
      step={step}
      onValueChange={(next) => {
        if (typeof next === "number") onValueChange(next);
      }}
      onValueCommit={(next) => {
        if (typeof next === "number") onValueCommit?.(next);
      }}
      className={cn("flex-1 min-w-0", className)}
    >
      <SliderControl className="relative flex h-5 w-full cursor-pointer touch-none items-center select-none">
        <SliderTrack className="relative h-1 w-full rounded-full bg-border">
          <SliderIndicator className="h-full rounded-full bg-brand" />
          <SliderThumb
            aria-label={ariaLabel}
            className="h-3.5 w-3.5 rounded-full border border-brand bg-white shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-brand/35 data-[disabled]:opacity-50"
          />
        </SliderTrack>
      </SliderControl>
    </SliderPrimitive>
  );
}
