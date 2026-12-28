import type { ComponentProps } from "react";
import {
  Input as InputPrimitive,
  InputGroup as InputGroupPrimitive,
  InputClear as InputClearPrimitive,
} from "@ui-sdk/react/input";
import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: Omit<ComponentProps<typeof InputPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <InputPrimitive
      className={cn(
        "flex h-7.5 w-full min-w-0 rounded-md border border-input bg-card px-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none transition-colors focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/15 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function InputGroup({
  className,
  ...props
}: Omit<ComponentProps<typeof InputGroupPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <InputGroupPrimitive
      className={cn(
        "flex h-[30px] flex-1 min-w-0 items-center gap-1.5 rounded-[7px] border border-input bg-[#fafafa] px-2 text-muted-foreground transition-colors focus-within:border-brand focus-within:bg-card",
        className,
      )}
      {...props}
    />
  );
}

export function InputClear({
  className,
  ...props
}: Omit<ComponentProps<typeof InputClearPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <InputClearPrimitive
      className={cn(
        "inline-flex h-4 w-4 items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground cursor-pointer",
        className,
      )}
      {...props}
    />
  );
}
