import {
  Select as SelectPrimitive,
  SelectContent as SelectContentPrimitive,
  SelectItem as SelectItemPrimitive,
  SelectItemIndicator as SelectItemIndicatorPrimitive,
  SelectItemText as SelectItemTextPrimitive,
  SelectTrigger as SelectTriggerPrimitive,
  SelectValue as SelectValuePrimitive,
} from "@ui-sdk/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const EMPTY_SENTINEL = "__default__";

export interface CompactSelectOption {
  value: string;
  label: string;
}

export function CompactSelect({
  value,
  options,
  onValueChange,
  "aria-label": ariaLabel,
  className,
}: {
  value: string;
  options: ReadonlyArray<CompactSelectOption>;
  onValueChange: (value: string) => void;
  "aria-label"?: string;
  className?: string;
}) {
  const mappedValue = value === "" ? EMPTY_SENTINEL : value;

  return (
    <SelectPrimitive
      value={mappedValue}
      onValueChange={(next) => {
        if (typeof next === "string") {
          onValueChange(next === EMPTY_SENTINEL ? "" : next);
        }
      }}
    >
      <SelectTriggerPrimitive
        aria-label={ariaLabel}
        className={cn(
          "inline-flex h-[26px] min-w-[104px] items-center justify-between gap-1.5 rounded-md border border-border bg-card px-2 text-[11.5px] font-medium text-foreground cursor-pointer transition-colors hover:bg-accent focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/15 outline-none",
          className,
        )}
      >
        <SelectValuePrimitive className="truncate" />
        <ChevronDown size={12} className="shrink-0 text-muted-foreground" />
      </SelectTriggerPrimitive>
      <SelectContentPrimitive
        sideOffset={4}
        align="end"
        className="z-[75] min-w-[var(--anchor-width,120px)] max-h-[260px] overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-[0_12px_30px_rgba(0,0,0,0.14)] outline-none"
      >
        {options.map((opt) => {
          const itemValue = opt.value === "" ? EMPTY_SENTINEL : opt.value;
          return (
            <SelectItemPrimitive
              key={itemValue}
              value={itemValue}
              className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[11.5px] text-foreground cursor-pointer select-none outline-none data-[highlighted]:bg-accent data-[selected]:font-medium data-[selected]:text-brand"
            >
              <SelectItemTextPrimitive>{opt.label}</SelectItemTextPrimitive>
              <SelectItemIndicatorPrimitive className="shrink-0 text-brand">
                <Check size={12} />
              </SelectItemIndicatorPrimitive>
            </SelectItemPrimitive>
          );
        })}
      </SelectContentPrimitive>
    </SelectPrimitive>
  );
}

export {
  SelectPrimitive as Select,
  SelectContentPrimitive as SelectContent,
  SelectItemIndicatorPrimitive as SelectItemIndicator,
  SelectItemPrimitive as SelectItem,
  SelectItemTextPrimitive as SelectItemText,
  SelectTriggerPrimitive as SelectTrigger,
  SelectValuePrimitive as SelectValue,
};
