import type { SiteLocale } from "./languages";
import en from "./messages/en.json";
import zhCN from "./messages/zh-CN.json";
import sv from "./messages/sv.json";
import pl from "./messages/pl.json";
import ptBR from "./messages/pt-BR.json";
import ja from "./messages/ja.json";
import ko from "./messages/ko.json";
import hi from "./messages/hi.json";
import es from "./messages/es.json";
import fr from "./messages/fr.json";
import de from "./messages/de.json";
import it from "./messages/it.json";
import zhTW from "./messages/zh-TW.json";
import nl from "./messages/nl.json";
export type Messages = typeof en;
const dictionaries: Record<SiteLocale, Messages> = {
  en,
  "zh-CN": zhCN,
  sv,
  pl,
  "pt-BR": ptBR,
  ja,
  ko,
  hi,
  es,
  fr,
  de,
  it,
  "zh-TW": zhTW,
  nl,
};
export function getMessages(locale: SiteLocale) {
  return dictionaries[locale];
}
