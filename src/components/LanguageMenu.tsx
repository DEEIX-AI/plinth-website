"use client";

import { Check, ChevronDown, ChevronRight, Languages, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { sitePaths, type SiteLocale, type SitePage } from "@/lib/content";
import { languages, locales, preferredLanguage } from "@/lib/languages";

type Props = { locale: SiteLocale; page: SitePage };
const prompts: Record<SiteLocale, [title: string, message: string, action: string, close: string]> =
  {
    en: [
      "Choose a language",
      "You’re reading this page in {from}. Switch to {to}?",
      "Switch to English",
      "Close",
    ],
    sv: [
      "Välj språk",
      "Du läser sidan på {from}. Vill du byta till {to}?",
      "Byt till svenska",
      "Stäng",
    ],
    pl: [
      "Wybierz język",
      "Aktualny język strony to {from}. Zmienić na {to}?",
      "Przełącz na polski",
      "Zamknij",
    ],
    "pt-BR": [
      "Escolha o idioma",
      "Você está lendo esta página em {from}. Quer mudar para {to}?",
      "Mudar para português",
      "Fechar",
    ],
    ja: [
      "言語を選択",
      "このページは現在 {from} で表示されています。{to}に切り替えますか？",
      "日本語に切り替える",
      "閉じる",
    ],
    ko: [
      "언어 선택",
      "현재 페이지의 언어는 {from}입니다. {to}로 바꾸시겠어요?",
      "한국어로 전환",
      "닫기",
    ],
    hi: [
      "भाषा चुनें",
      "आप यह पेज {from} में पढ़ रहे हैं। क्या आप {to} में पढ़ना चाहेंगे?",
      "हिन्दी में पढ़ें",
      "बंद करें",
    ],
    es: [
      "Elige el idioma",
      "Estás leyendo esta página en {from}. ¿Quieres cambiar a {to}?",
      "Cambiar a español",
      "Cerrar",
    ],
    fr: [
      "Choisir la langue",
      "Cette page est en {from}. Voulez-vous passer en {to} ?",
      "Passer au français",
      "Fermer",
    ],
    de: [
      "Sprache wählen",
      "Die Seite wird auf {from} angezeigt. Zu {to} wechseln?",
      "Zu Deutsch wechseln",
      "Schließen",
    ],
    it: [
      "Scegli la lingua",
      "Stai leggendo questa pagina in {from}. Vuoi passare a {to}?",
      "Passa all’italiano",
      "Chiudi",
    ],
    "zh-CN": ["选择语言", "当前页面是 {from}，要切换到 {to} 吗？", "切换到简体中文", "关闭"],
    "zh-TW": ["選擇語言", "目前頁面是 {from}，要切換到 {to} 嗎？", "切換到繁體中文", "關閉"],
    nl: [
      "Kies je taal",
      "Je leest deze pagina in het {from}. Wil je overschakelen naar {to}?",
      "Naar het Nederlands",
      "Sluiten",
    ],
  };

function Flag({ locale }: { locale: SiteLocale }) {
  return (
    <img
      className="language-flag"
      alt=""
      src={"/flags/" + languages[locale].flag + ".svg"}
      width={18}
      height={18}
    />
  );
}

function detailSuffix(page: SitePage) {
  if (page !== "extensions") return "";
  const id = location.pathname.split("/" + page + "/")[1];
  return id ? "/" + id : "";
}

function browserPreference() {
  return preferredLanguage(
    navigator.languages?.length ? navigator.languages : [navigator.language],
  );
}
const preferenceKey = "plinth.site.language";
const scrollKey = "plinth.site.reading-position";
const preferenceChanged = "plinth:language";
function remember(value: string) {
  try {
    localStorage.setItem(preferenceKey, value);
  } catch {
    /* Private browsing can disable storage. */
  }
  window.dispatchEvent(new Event(preferenceChanged));
}

function changeLanguage(event: MouseEvent<HTMLAnchorElement>, target: SiteLocale) {
  const link = event.currentTarget;
  link.search = location.search;
  link.hash = location.hash;
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  remember(target);
  if (link.pathname === location.pathname) {
    event.preventDefault();
    return;
  }
  // A real link keeps language changes usable in new tabs and across root layouts.
  if (location.hash || scrollY < 80) return;
  const sections = [...document.querySelectorAll("main > *, footer")];
  const index = sections.findLastIndex((node) => node.getBoundingClientRect().top <= 100);
  const rect = sections[index]?.getBoundingClientRect();
  if (!rect?.height) return;
  try {
    sessionStorage.setItem(
      scrollKey,
      JSON.stringify({
        path: link.pathname,
        index,
        ratio: (100 - rect.top) / rect.height,
        at: Date.now(),
      }),
    );
  } catch {
    /* Navigation still works. */
  }
}
function restorePosition() {
  try {
    const item = sessionStorage.getItem(scrollKey);
    if (!item) return;
    sessionStorage.removeItem(scrollKey);
    const { path, index, ratio, at } = JSON.parse(item);
    if (path !== location.pathname || location.hash || Date.now() - at > 15000) return;
    const section = document.querySelectorAll("main > *, footer")[index];
    if (!section) return;
    const rect = section.getBoundingClientRect();
    window.scrollTo({ top: scrollY + rect.top + ratio * rect.height - 100, behavior: "instant" });
  } catch {
    /* Missing or invalid session state. */
  }
}

export function LanguageSuggestion({ locale, page }: Props) {
  const [target, setTarget] = useState<SiteLocale>();
  const titleId = useId();
  useEffect(() => {
    restorePosition();
    const match = browserPreference();
    function refresh() {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(preferenceKey);
      } catch {}
      const chosen = locales.some((id) => id === saved);
      setTarget(!chosen && match !== locale && saved !== "dismiss:" + match ? match : undefined);
    }
    function hide() {
      setTarget(undefined);
    }
    refresh();
    window.addEventListener(preferenceChanged, hide);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(preferenceChanged, hide);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [locale, page]);
  function dismiss() {
    const browser = browserPreference();
    remember("dismiss:" + browser);
    setTarget(undefined);
  }
  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        !document.querySelector("dialog[open], .language-options, #site-links[data-open=true]")
      )
        dismiss();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [target]);
  if (!target) return null;
  const [title, message, action, close] = prompts[target];
  const [start, middle, end] = message.split(/\{(?:from|to)\}/);
  return (
    <aside
      className="language-suggestion"
      aria-labelledby={titleId}
      lang={target}
      aria-live="polite"
    >
      <div>
        <h2 id={titleId}>{title}</h2>
        <button type="button" onClick={dismiss} aria-label={close}>
          <X size={20} />
        </button>
        <p>
          {start}
          <strong lang={locale}>{languages[locale].name}</strong>
          {middle}
          <strong>{languages[target].name}</strong>
          {end}
        </p>
      </div>
      <div className="language-action">
        <span aria-hidden="true">
          <Flag locale={locale} />
          <ChevronRight size={15} />
          <Flag locale={target} />
        </span>
        <a
          href={sitePaths(target)[page] + detailSuffix(page)}
          hrefLang={target}
          onClick={(e) => changeLanguage(e, target)}
        >
          {action}
        </a>
      </div>
    </aside>
  );
}

export function LanguageMenu({
  locale,
  page,
  placement = "bottom",
  compact = false,
}: Props & { placement?: "top" | "bottom"; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [suffix, setSuffix] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const options = list.current!;
    const active = options.querySelector<HTMLElement>('[aria-checked="true"]')!;
    options.scrollTop = active.offsetTop - (options.clientHeight - active.offsetHeight) / 2;
    active.focus({ preventScroll: true });
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function toggle() {
    setSuffix(detailSuffix(page) + location.search + location.hash);
    setOpen((v) => !v);
  }
  return (
    <div
      ref={root}
      className="language-menu"
      data-placement={placement}
      data-compact={compact ? "true" : undefined}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
          return;
        }
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        if (!open) {
          toggle();
          return;
        }
        const links = Array.from(list.current!.querySelectorAll("a"));
        const i = links.indexOf(document.activeElement as HTMLAnchorElement);
        const next =
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? links.length - 1
              : (i + (e.key === "ArrowUp" ? -1 : 1) + links.length) % links.length;
        links[next].focus();
      }}
    >
      <button
        type="button"
        ref={trigger}
        className={compact ? "nav-icon language-trigger-icon" : "language-trigger"}
        aria-label={prompts[locale][0]}
        title={compact ? languages[locale].name : undefined}
        aria-haspopup="menu"
        aria-controls={open ? id : undefined}
        aria-expanded={open}
        onClick={toggle}
      >
        <Languages size={compact ? 17 : 16} aria-hidden="true" />
        {!compact && (
          <>
            <span>{languages[locale].name}</span>
            <ChevronDown size={13} />
          </>
        )}
      </button>
      {open && (
        <div
          ref={list}
          className="language-options"
          id={id}
          role="menu"
          aria-label={prompts[locale][0]}
        >
          {locales.map((code) => {
            const { name } = languages[code];
            const active = code === locale;
            return (
              <a
                key={code}
                role="menuitemradio"
                aria-checked={active}
                href={sitePaths(code)[page] + suffix}
                hrefLang={code}
                tabIndex={active ? 0 : -1}
                onKeyDown={(e) => {
                  if (e.key === " ") {
                    e.preventDefault();
                    e.currentTarget.click();
                  }
                }}
                onClick={(e) => {
                  changeLanguage(e, code);
                  setOpen(false);
                  trigger.current?.focus({ preventScroll: true });
                }}
              >
                <Flag locale={code} />
                <span lang={code}>{name}</span>
                {active && <Check size={16} />}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
