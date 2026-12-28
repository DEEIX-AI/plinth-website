"use client";

import { useMessages } from "./Messages";
import { readSiteAttribution } from "@/lib/attribution";
import { sourceLocale } from "@/lib/languages";
import { CheckIcon } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import type { SiteLocale } from "@/lib/content";

interface NewsletterFormProps {
  locale: SiteLocale;
  source?: "footer" | "downloads";
  variant?: "compact" | "card";
}

type SubmitState = "idle" | "submitting" | "success" | "already" | "invalid" | "error";

export function NewsletterForm({
  locale,
  source = "downloads",
  variant = "card",
}: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<SubmitState>("idle");
  const m = useMessages();

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setState("invalid");
      return;
    }

    setState("submitting");
    const attr = readSiteAttribution();
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          locale: sourceLocale(locale),
          source,
          ref: attr?.source ?? "",
          campaign: attr?.campaign ?? "",
          website,
        }),
      });

      if (res.status === 400) {
        setState("invalid");
        return;
      }

      if (!res.ok) {
        setState("error");
        return;
      }

      const data = (await res.json()) as { ok?: boolean; alreadySubscribed?: boolean };
      if (!data.ok) {
        setState("error");
        return;
      }

      setState(data.alreadySubscribed ? "already" : "success");
      setEmail("");
    } catch {
      setState("error");
    }
  };

  const isCompact = variant === "compact";
  const statusMessage =
    state === "success"
      ? m.ui.success
      : state === "already"
        ? m.ui.already
        : state === "invalid"
          ? m.ui.invalid
          : state === "error"
            ? m.ui.error
            : null;

  return (
    <div className={isCompact ? "mt-5 max-w-[320px]" : ""}>
      {isCompact && <p className="text-[12px] font-medium text-[var(--ink)]">{m.ui.subscribe}</p>}

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`${isCompact ? "mt-2" : "mt-3"} flex items-center gap-2`}
      >
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <input
          type="email"
          name="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state !== "idle" && state !== "submitting") {
              setState("idle");
            }
          }}
          placeholder={m.ui.exampleEmail}
          aria-label={m.ui.email}
          className={`min-w-0 flex-1 rounded-none border border-[var(--site-border-15)] bg-[var(--paper)] px-3.5 text-[var(--ink)] placeholder:text-[var(--hint)] focus:border-[var(--ink)] focus:outline-none ${
            isCompact ? "h-8 text-[12.5px]" : "h-9 text-[13px]"
          }`}
        />
        <button
          type="submit"
          disabled={state === "submitting"}
          className={`newsletter-submit inline-flex shrink-0 cursor-pointer items-center justify-center font-medium transition-opacity hover:opacity-85 disabled:opacity-60 ${
            isCompact ? "h-8 px-3.5 text-[12px]" : "h-9 px-4 text-[12.5px]"
          }`}
        >
          {state === "submitting"
            ? m.ui.sending
            : state === "success"
              ? m.ui.subscribed
              : m.ui.notify}
        </button>
      </form>

      {statusMessage ? (
        <p
          role="status"
          className={`mt-1.5 inline-flex items-center gap-1 text-[11.5px] ${
            state === "success" || state === "already" ? "text-[#16805F]" : "text-[#C9342C]"
          }`}
        >
          {(state === "success" || state === "already") && (
            <CheckIcon className="size-3 shrink-0" />
          )}
          <span>{statusMessage}</span>
        </p>
      ) : (
        <p className="mt-1.5 text-[11.5px] text-[#8E8E93]">{m.ui.only}</p>
      )}
    </div>
  );
}
