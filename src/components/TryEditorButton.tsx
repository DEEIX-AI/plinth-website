"use client";

import { SquarePen } from "lucide-react";
import { useContext } from "react";
import type { Workspace } from "@/lib/features";
import { HomeEditor } from "./Playback";

export function TryEditorButton({
  workspace,
  label,
}: {
  workspace: Workspace;
  label: string;
}) {
  const openEditor = useContext(HomeEditor);
  if (!openEditor) return null;
  return (
    <button
      type="button"
      className="text-link"
      aria-haspopup="dialog"
      onClick={() => openEditor(workspace)}
    >
      <SquarePen size={14} aria-hidden="true" />
      {label}
    </button>
  );
}
