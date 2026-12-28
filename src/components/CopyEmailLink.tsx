"use client";

import { useMessages } from "./Messages";
import { CheckIcon, CopyIcon, MailIcon } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { CONTACT_EMAIL, CONTACT_URL } from "@/lib/content";

interface CopyEmailLinkProps {
  variant: "icon" | "link";
  label?: string;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy execCommand copy.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CopyEmailLink({ variant, label = CONTACT_EMAIL }: CopyEmailLinkProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const m = useMessages();

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = async (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const ok = await copyText(CONTACT_EMAIL);
    if (!ok) {
      window.location.href = CONTACT_URL;
      return;
    }
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const copiedText = m.ui.copied;
  const hintTitle = m.ui.copy + " · " + CONTACT_EMAIL;

  if (variant === "icon") {
    return (
      <span className="relative inline-flex items-center">
        <a
          href={CONTACT_URL}
          onClick={handleClick}
          aria-label={copied ? copiedText : hintTitle}
          title={copied ? copiedText : hintTitle}
          className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-full border bg-white transition-colors ${
            copied
              ? "border-[#16805F]/30 text-[#16805F]"
              : "border-black/[0.08] text-[#6E6E73] hover:border-black/[0.16] hover:bg-[#F5F5F7] hover:text-[#111113]"
          }`}
        >
          {copied ? <CheckIcon className="size-[15px]" /> : <MailIcon className="size-[15px]" />}
        </a>

        {copied ? (
          <span
            role="status"
            className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#111113] px-2 py-1 text-[11px] font-medium text-white shadow-sm"
          >
            {copiedText}
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <a
      href={CONTACT_URL}
      onClick={handleClick}
      title={copied ? copiedText : hintTitle}
      className={`group inline-flex cursor-pointer items-center gap-1.5 text-[13px] leading-[1.45] transition-colors ${
        copied ? "font-medium text-[#16805F]" : "text-[#6E6E73] hover:text-[#111113]"
      }`}
    >
      <span>{copied ? copiedText : label}</span>
      {copied ? (
        <CheckIcon className="size-3 shrink-0 text-[#16805F]" />
      ) : (
        <CopyIcon className="size-3 shrink-0 text-[#AEAEB2] opacity-75 transition-opacity group-hover:text-[#111113] group-hover:opacity-100" />
      )}
    </a>
  );
}
