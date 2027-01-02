"use client";

import { SquarePen } from "lucide-react";
import { useContext } from "react";
import type { Workspace } from "@/lib/features";
import { HomeEditor } from "./Playback";

export function TryEditorButton({
  workspace,
  label,
  className = "text-link",
  showIcon = true,
  onOpen,
}: {
  workspace: Workspace;
  label: string;
  className?: string;
  showIcon?: boolean;
  onOpen?: () => void;
}) {
  const openEditor = useContext(HomeEditor);
  if (!openEditor) return null;
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={() => {
        onOpen?.();
        openEditor(workspace);
      }}
    >
      {showIcon && <SquarePen size={15} aria-hidden="true" />}
      {label}
    </button>
  );
}
