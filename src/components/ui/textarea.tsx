import type { ComponentProps } from "react";
import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea";
import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: Omit<ComponentProps<typeof TextareaPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <TextareaPrimitive
      className={cn(
        "w-full min-h-[180px] resize-none rounded-[7px] border border-input bg-[#fafafa] p-2.5 font-mono text-[11.5px] leading-relaxed text-foreground placeholder:text-muted-foreground outline-none transition-colors focus-visible:border-brand focus-visible:bg-card",
        className,
      )}
      {...props}
    />
  );
}
