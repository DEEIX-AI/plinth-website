import type { ComponentProps } from "react";
import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch";
import { cn } from "@/lib/utils";

export function Switch({
  className,
  ...props
}: Omit<ComponentProps<typeof SwitchPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <SwitchPrimitive
      className={cn(
        "inline-flex h-[18px] w-8 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-zinc-200 p-[2px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40 data-[checked]:bg-brand data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchThumb className="pointer-events-none block h-[14px] w-[14px] rounded-full bg-white shadow-xs transition-transform data-[checked]:translate-x-[14px]" />
    </SwitchPrimitive>
  );
}
