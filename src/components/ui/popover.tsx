import type { ComponentProps } from "react";
import {
  Popover as PopoverPrimitive,
  PopoverClose as PopoverClosePrimitive,
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger as PopoverTriggerPrimitive,
} from "@ui-sdk/react/popover";
import { cn } from "@/lib/utils";

export const Popover = PopoverPrimitive;
export const PopoverTrigger = PopoverTriggerPrimitive;
export const PopoverClose = PopoverClosePrimitive;
export const PopoverTitle = PopoverTitlePrimitive;
export const PopoverDescription = PopoverDescriptionPrimitive;

export function PopoverContent({
  className,
  sideOffset = 6,
  ...props
}: Omit<ComponentProps<typeof PopoverContentPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <PopoverContentPrimitive
      sideOffset={sideOffset}
      className={cn(
        "min-w-[220px] overflow-y-auto rounded-[10px] border border-border bg-popover p-1.5 text-popover-foreground shadow-[0_14px_36px_rgba(0,0,0,0.14)]",
        className,
      )}
      {...props}
    />
  );
}
