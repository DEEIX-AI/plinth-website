"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/lib/content";

export function DocsCopyMarkdown({
  rawMarkdown,
  locale,
}: {
  rawMarkdown: string;
  locale: Locale;
}) {
  const [copied, setCopied] = useState(false);
  const isZh = locale === "zh-CN";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawMarkdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  };

  return (
    <button
      type="button"
      className="docs-copy-md-btn"
      data-copied={copied ? "true" : "false"}
      onClick={handleCopy}
      aria-label={isZh ? "复制页面 Markdown 原文" : "Copy page Markdown"}
    >
      {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
      <span>{copied ? (isZh ? "已复制" : "Copied") : isZh ? "复制 MD" : "Copy MD"}</span>
    </button>
  );
}
