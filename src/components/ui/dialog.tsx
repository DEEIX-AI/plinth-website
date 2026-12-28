import type { ComponentProps, HTMLAttributes, ReactNode } from "react";
import {
  Dialog as DialogPrimitive,
  DialogBackdrop,
  DialogClose as DialogClosePrimitive,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogTitle as DialogTitlePrimitive,
  DialogTrigger as DialogTriggerPrimitive,
} from "@ui-sdk/react/dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive;
export const DialogTrigger = DialogTriggerPrimitive;
export const DialogClose = DialogClosePrimitive;

export function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: Omit<ComponentProps<typeof DialogContentPrimitive>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
  showCloseButton?: boolean;
}) {
  return (
    <>
      <DialogBackdrop />
      <DialogContentPrimitive
        className={cn(
          "flex w-[calc(100%-2.5rem)] max-w-[520px] flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-[0_24px_60px_rgba(0,0,0,0.24)]",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogClosePrimitive
            aria-label="Close"
            className="absolute top-3 right-3 inline-flex h-[26px] w-[26px] items-center justify-center rounded-md border border-transparent bg-transparent text-muted-foreground cursor-pointer transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <X size={16} />
          </DialogClosePrimitive>
        )}
      </DialogContentPrimitive>
    </>
  );
}

export function DialogHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-b border-[#ededf0] px-4 py-3.5 pr-12 shrink-0",
        className,
      )}
      {...props}
    />
  );
}

export function DialogTitle({
  className,
  ...props
}: Omit<ComponentProps<typeof DialogTitlePrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <DialogTitlePrimitive
      className={cn("m-0 text-sm font-semibold text-foreground", className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: Omit<ComponentProps<typeof DialogDescriptionPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <DialogDescriptionPrimitive
      className={cn("m-0 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

export function DialogFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center justify-end gap-2 mt-3.5", className)}
      {...props}
    />
  );
}
