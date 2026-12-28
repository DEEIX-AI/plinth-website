export const bootstrapScript = `(() => {
  try {
    const saved = localStorage.getItem("plinth.site.theme");
    const theme = saved === "dark" || saved === "light"
      ? saved
      : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");

    const ua = navigator.userAgent || "";
    let os = "";
    let assetKey = "";
    try {
      const raw = localStorage.getItem("plinth.site.device");
      if (raw) {
        const cached = JSON.parse(raw);
        if (
          cached &&
          cached.ua === ua &&
          (cached.os === "macos" || cached.os === "windows" || cached.os === "linux")
        ) {
          os = cached.os;
          if (typeof cached.assetKey === "string") assetKey = cached.assetKey;
        }
      }
    } catch {}

    if (!os && !/iPhone|iPad|iPod|Android/i.test(ua)) {
      const uaData = navigator.userAgentData;
      const hint = ((uaData && uaData.platform) || "") + " " + (navigator.platform || "") + " " + ua;
      if (/Win/i.test(hint)) {
        os = "windows";
        assetKey = /\\b(?:aarch64|arm64)\\b/i.test(hint) ? "windows-arm64-exe" : "windows-exe";
      } else if (/Mac/i.test(hint)) {
        os = "macos";
        assetKey = "macos-arm64";
      } else if (/Linux|X11/i.test(hint)) {
        os = "linux";
        assetKey = /\\b(?:aarch64|arm64)\\b/i.test(hint) ? "linux-arm64-appimage" : "linux-appimage";
      }
    }

    if (os) root.dataset.os = os;
    if (assetKey) root.dataset.asset = assetKey;
  } catch {}

  try {
    const ATTR_KEY = "plinth.site.attribution";
    const ALIASES = {
      xhs: "xiaohongshu",
      gh: "github",
      bili: "bilibili",
      wx: "wechat",
      weixin: "wechat",
      twitter: "x",
      ph: "producthunt",
      hackernews: "hn",
    };
    const normSrc = (v) => {
      const s = String(v || "").trim().toLowerCase();
      const mapped = ALIASES[s] || s;
      return /^[a-z0-9][a-z0-9._-]{0,47}$/.test(mapped) ? mapped : "";
    };
    const normMed = (v) => {
      const s = String(v || "").trim().toLowerCase();
      return /^[a-z0-9_-]{1,32}$/.test(s) ? s : "";
    };
    const normCmp = (v) => {
      const s = String(v || "").trim().toLowerCase();
      return /^[a-z0-9][a-z0-9._-]{0,63}$/.test(s) ? s : "";
    };
    const params = new URLSearchParams(location.search);
    const rawUtmSrc = params.get("utm_source");
    const rawRef = params.get("ref");
    const utmSrc = normSrc(rawUtmSrc);
    const refSrc = normSrc(rawRef);

    if (utmSrc || refSrc) {
      const source = utmSrc || refSrc;
      const medium =
        normMed(params.get("utm_medium")) ||
        (refSrc && /^friend[_-]/i.test((rawRef || "").trim()) ? "referral" : utmSrc ? "" : "ref");
      const campaign = normCmp(params.get("utm_campaign"));
      sessionStorage.setItem(
        ATTR_KEY,
        JSON.stringify({ source, medium, campaign, ts: Date.now() }),
      );
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"].forEach(
        (k) => params.delete(k),
      );
      const q = params.toString();
      const clean = location.pathname + (q ? "?" + q : "") + location.hash;
      history.replaceState(history.state, "", clean);
    } else if (!sessionStorage.getItem(ATTR_KEY) && document.referrer) {
      const refUrl = new URL(document.referrer);
      const rawHost = refUrl.hostname.toLowerCase();
      const internal =
        rawHost === "plinthwrite.com" ||
        rawHost === "www.plinthwrite.com" ||
        rawHost === "docs.plinthwrite.com" ||
        rawHost === "dl.plinthwrite.com" ||
        rawHost === "api.plinthwrite.com" ||
        rawHost === "localhost" ||
        rawHost === "127.0.0.1" ||
        rawHost.endsWith(".workers.dev");
      if (!internal && (refUrl.protocol === "https:" || refUrl.protocol === "http:")) {
        const h = rawHost.replace(/^www\./, "");
        let source = "";
        let medium = "referral";
        if (h === "github.com" || h === "gist.github.com") { source = "github"; }
        else if (h === "xiaohongshu.com" || h.endsWith(".xiaohongshu.com") || h === "xhslink.com") { source = "xiaohongshu"; medium = "social"; }
        else if (h === "v2ex.com" || h.endsWith(".v2ex.com")) { source = "v2ex"; medium = "community"; }
        else if (h === "news.ycombinator.com") { source = "hn"; medium = "community"; }
        else if (h === "t.co" || h === "x.com" || h === "twitter.com") { source = "x"; medium = "social"; }
        else if (h === "reddit.com" || h === "old.reddit.com" || h.endsWith(".reddit.com")) { source = "reddit"; medium = "community"; }
        else if (h === "bilibili.com" || h.endsWith(".bilibili.com") || h === "b23.tv") { source = "bilibili"; medium = "video"; }
        else if (h === "zhihu.com" || h === "link.zhihu.com" || h.endsWith(".zhihu.com")) { source = "zhihu"; medium = "community"; }
        else if (h === "juejin.cn" || h.endsWith(".juejin.cn")) { source = "juejin"; medium = "community"; }
        else if (h === "sspai.com" || h.endsWith(".sspai.com")) { source = "sspai"; }
        else if (h === "producthunt.com" || h.endsWith(".producthunt.com")) { source = "producthunt"; }
        else if (h === "discord.com" || h === "discord.gg") { source = "discord"; medium = "community"; }
        else if (h === "google.com" || h.startsWith("google.") || h.includes(".google.")) { source = "google"; medium = "organic"; }
        else if (h === "bing.com" || h.endsWith(".bing.com")) { source = "bing"; medium = "organic"; }
        else if (h === "baidu.com" || h.endsWith(".baidu.com")) { source = "baidu"; medium = "organic"; }
        else if (h === "duckduckgo.com" || h.endsWith(".duckduckgo.com")) { source = "duckduckgo"; medium = "organic"; }
        else if (h === "perplexity.ai" || h.endsWith(".perplexity.ai")) { source = "perplexity"; medium = "organic"; }
        else if (h === "chatgpt.com" || h === "chat.openai.com") { source = "chatgpt"; medium = "organic"; }
        else if (h === "mp.weixin.qq.com" || h === "servicewechat.com") { source = "wechat"; medium = "social"; }
        else if (h === "youtube.com" || h.endsWith(".youtube.com") || h === "youtu.be") { source = "youtube"; medium = "video"; }
        else { source = normSrc(h); }
        if (source) {
          sessionStorage.setItem(
            ATTR_KEY,
            JSON.stringify({ source, medium, campaign: "", ts: Date.now() }),
          );
        }
      }
    }
  } catch {}
})();`;
