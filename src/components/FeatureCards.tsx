import { FileCheck2, History, Split } from "lucide-react";
import type { SiteLocale } from "@/lib/content";
import type { Tool } from "@/lib/gallery";
import { getMessages } from "@/lib/messages";
import { TOOL_ICONS, TOOL_SHORTCUTS } from "./feature-icons";

export function FeatureCards({ locale, items }: { locale: SiteLocale; items: readonly Tool[] }) {
  const { tools } = getMessages(locale);
  return (
    <div className="feat-grid">
      {items.map((tool) => {
        const Icon = TOOL_ICONS[tool];
        const [title, caption] = tools[tool];
        const shortcut = TOOL_SHORTCUTS[tool];
        return (
          <article key={tool} className="feat-card">
            <div className="feat-card-top">
              <span className="feat-icon">
                <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
              </span>
              {shortcut && <kbd className="feat-kbd">{shortcut}</kbd>}
            </div>
            <h3>{title}</h3>
            <p>{caption}</p>
          </article>
        );
      })}
    </div>
  );
}

export function ProtectionCards({ locale }: { locale: SiteLocale }) {
  const { protection } = getMessages(locale);
  const protectionCards = [
    [Split, protection.conflict],
    [History, protection.history],
    [FileCheck2, protection.updates],
  ] as const;

  return (
    <div className="feat-grid">
      {protectionCards.map(([Icon, item]) => (
        <article key={item.title} className="feat-card">
          <div className="feat-card-top">
            <span className="feat-icon">
              <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
          </div>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </article>
      ))}
    </div>
  );
}
