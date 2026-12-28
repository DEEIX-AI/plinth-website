import {
  Progress as ProgressPrimitive,
  ProgressIndicator,
  ProgressTrack,
} from "@ui-sdk/react/progress";
import { cn } from "@/lib/utils";

export function Progress({
  value,
  max = 100,
  className,
}: {
  value: number | null;
  max?: number;
  className?: string;
}) {
  return (
    <ProgressPrimitive value={value} max={max} className={cn("w-full", className)}>
      <ProgressTrack className="relative h-1.5 w-full overflow-hidden rounded-full bg-border">
        <ProgressIndicator className="h-full bg-brand transition-[width] duration-75 ease-linear" />
      </ProgressTrack>
    </ProgressPrimitive>
  );
}
