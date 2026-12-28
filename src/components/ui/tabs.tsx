import type { ComponentProps } from "react";
import {
  Tabs as TabsPrimitive,
  TabsIndicator as TabsIndicatorPrimitive,
  TabsList as TabsListPrimitive,
  TabsPanel as TabsPanelPrimitive,
  TabsTab as TabsTabPrimitive,
} from "@ui-sdk/react/tabs";
import { cn } from "@/lib/utils";

export function Tabs<T extends string = string>({
  className,
  ...props
}: Omit<ComponentProps<typeof TabsPrimitive<T>>, "className"> & {
  className?: string;
}) {
  return <TabsPrimitive<T> className={cn(className)} {...props} />;
}

export function TabsList({
  className,
  ...props
}: Omit<ComponentProps<typeof TabsListPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <TabsListPrimitive
      className={cn("relative flex items-center border-b border-border", className)}
      {...props}
    />
  );
}

export function TabsTab({
  className,
  ...props
}: Omit<ComponentProps<typeof TabsTabPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <TabsTabPrimitive
      className={cn(
        "relative inline-flex items-center justify-center gap-1.5 border-0 border-b-2 border-transparent bg-transparent px-3 py-2 text-[12.5px] font-medium text-muted-foreground cursor-pointer transition-colors hover:text-foreground data-[selected]:border-brand data-[selected]:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/35",
        className,
      )}
      {...props}
    />
  );
}

export function TabsPanel({
  className,
  ...props
}: Omit<ComponentProps<typeof TabsPanelPrimitive>, "className"> & {
  className?: string;
}) {
  return <TabsPanelPrimitive className={cn("outline-none", className)} {...props} />;
}

export function TabsIndicator({
  className,
  ...props
}: Omit<ComponentProps<typeof TabsIndicatorPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <TabsIndicatorPrimitive
      className={cn("pointer-events-none", className)}
      {...props}
    />
  );
}
