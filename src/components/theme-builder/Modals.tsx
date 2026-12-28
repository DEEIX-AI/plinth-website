import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  FileUp,
  Globe,
  Share2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatMsg, getBuilderMessages } from "./i18n";
import type { BuilderLocale, BuilderState } from "./types";
import {
  buildThemeExtensionZip,
  isValidExtensionId,
  isValidSemver,
  patchTomlMetadata,
  sanitizeExtensionId,
} from "./zip";

function copyText(text: string): Promise<void> {
  return navigator.clipboard?.writeText(text) ?? Promise.resolve();
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------------- Import Modal ---------------- */

export function ImportModal({
  locale,
  initialError,
  onImport,
  onClose,
}: {
  locale: BuilderLocale;
  initialError: string | null;
  onImport: (toml: string) => string | null;
  onClose: () => void;
}) {
  const m = getBuilderMessages(locale);
  const [tab, setTab] = useState<"file" | "code" | "url">("file");
  const [code, setCode] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const submitToml = (source: string) => {
    const err = onImport(source);
    if (err) setError(err);
    else onClose();
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const text = await file.text();
    submitToml(text);
  };

  const handleUrl = async () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(trimmed);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      submitToml(text);
    } catch (err) {
      setError(
        formatMsg(m.modals.fetchError, {
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{m.modals.importTitle}</DialogTitle>
        </DialogHeader>

        <Tabs
          value={tab}
          onValueChange={(next) => {
            if (next === "code" || next === "file" || next === "url") {
              setTab(next);
              setError(null);
            }
          }}
        >
          <TabsList className="px-4 pt-1 gap-0.5">
            <TabsTab value="file">
              <FileUp size={14} /> {m.modals.fromFile}
            </TabsTab>
            <TabsTab value="code">
              <Code2 size={14} /> {m.modals.fromCode}
            </TabsTab>
            <TabsTab value="url">
              <Globe size={14} /> {m.modals.fromUrl}
            </TabsTab>
          </TabsList>

          <div className="p-4 overflow-y-auto">
            <TabsPanel value="code">
              <Textarea
                rows={10}
                placeholder={'schema_version = 1\nid = "custom.my-theme"\nname = "My Theme"\n...'}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              {error && <p className="tb-error-banner">{error}</p>}
              <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                  {m.modals.cancel}
                </Button>
                <Button
                  variant="default"
                  disabled={!code.trim()}
                  onClick={() => submitToml(code)}
                >
                  {m.modals.importPreview}
                </Button>
              </DialogFooter>
            </TabsPanel>

            <TabsPanel value="file">
              <label
                className="tb-dropzone"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleFile(e.dataTransfer.files?.[0]);
                }}
              >
                <FileUp size={24} className="opacity-50" />
                <span>{m.modals.dropzone}</span>
                <input
                  type="file"
                  accept=".toml,text/plain"
                  className="sr-only"
                  onChange={(e) => void handleFile(e.target.files?.[0])}
                />
              </label>
              {error && <p className="tb-error-banner">{error}</p>}
            </TabsPanel>

            <TabsPanel value="url">
              <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
                <span>{m.modals.urlLabel}</span>
                <Input
                  type="url"
                  placeholder="https://raw.githubusercontent.com/.../theme.toml"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </label>
              {error && <p className="tb-error-banner">{error}</p>}
              <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                  {m.modals.cancel}
                </Button>
                <Button
                  variant="default"
                  disabled={!url.trim() || busy}
                  onClick={() => void handleUrl()}
                >
                  {busy ? m.modals.fetching : m.modals.fetchImport}
                </Button>
              </DialogFooter>
            </TabsPanel>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Export Modal ---------------- */

export function ExportModal({
  state,
  locale,
  onShare,
  onClose,
}: {
  state: BuilderState;
  locale: BuilderLocale;
  onShare: () => void;
  onClose: () => void;
}) {
  const m = getBuilderMessages(locale);
  const [tab, setTab] = useState<"toml" | "extension">("toml");
  const [copied, setCopied] = useState(false);

  const [extId, setExtId] = useState(() =>
    state.meta.id.startsWith("plinth.")
      ? `custom.${state.meta.id.slice("plinth.".length)}-remix`
      : sanitizeExtensionId(state.meta.id),
  );
  const [extName, setExtName] = useState(() =>
    state.meta.id.startsWith("plinth.") ? `${state.meta.name} Custom` : state.meta.name,
  );
  const [extVersion, setExtVersion] = useState(state.meta.version || "1.0.0");
  const [extAuthor, setExtAuthor] = useState(state.meta.author || "");
  const [extDesc, setExtDesc] = useState(state.meta.description || "");

  const idValid = isValidExtensionId(extId.trim());
  const verValid = isValidSemver(extVersion.trim());
  const previewToml = patchTomlMetadata(state.toml, {
    id: extId.trim() || state.meta.id,
    name: extName.trim() || state.meta.name,
    version: extVersion.trim() || "1.0.0",
    author: extAuthor,
    description: extDesc,
  });

  const handleCopy = () => {
    void copyText(previewToml);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleDownloadToml = () => {
    downloadBlob(new Blob([previewToml], { type: "text/plain;charset=utf-8" }), "theme.toml");
  };

  const handleDownloadZip = () => {
    const blob = buildThemeExtensionZip({
      id: extId,
      name: extName,
      version: extVersion,
      author: extAuthor,
      description: extDesc,
      toml: state.toml,
    });
    const safeName = sanitizeExtensionId(extId).replace(/\./g, "-");
    downloadBlob(blob, `${safeName}-${extVersion.trim() || "1.0.0"}.zip`);
  };

  return (
    <Dialog open onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-w-[680px]">
        <DialogHeader>
          <DialogTitle>{m.modals.exportTitle}</DialogTitle>
        </DialogHeader>

        <Tabs
          value={tab}
          onValueChange={(next) => {
            if (next === "toml" || next === "extension") setTab(next);
          }}
        >
          <TabsList className="px-4 pt-1 gap-0.5">
            <TabsTab value="toml">theme.toml</TabsTab>
            <TabsTab value="extension">{m.modals.extensionTab}</TabsTab>
          </TabsList>

          <div className="p-4 overflow-y-auto">
            <TabsPanel value="toml">
              <div className="flex items-center gap-3">
                <div className="flex shrink-0 overflow-hidden rounded-md border border-border" aria-hidden="true">
                  {["editor_bg", "text", "accent", "error"].map((key) => (
                    <span key={key} className="h-7 w-4" style={{ backgroundColor: state.resolved.palette[key] }} />
                  ))}
                </div>
                <strong className="truncate text-sm">{extName || state.meta.name}</strong>
              </div>
              {state.diagnostics.errors.length > 0 ? (
                <div role="alert" className="tb-error-banner">
                  <strong>{m.modals.fixBeforeImport}</strong>
                  <p>{state.diagnostics.errors[0]}</p>
                </div>
              ) : (
                <p className="tb-hint-box">{m.modals.tomlHint}</p>
              )}
              <details className="mt-3 text-xs text-muted-foreground">
                <summary className="cursor-pointer py-1">{m.tabs.source}</summary>
                <pre className="tb-export-pre">{previewToml}</pre>
              </details>
              <DialogFooter>
                <Button variant="outline" onClick={onShare}>
                  <Share2 size={14} /> {m.modals.copyShareLink}
                </Button>
                <Button variant="outline" onClick={handleCopy}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? m.modals.copied : m.modals.copyToml}
                </Button>
                <Button variant="default" onClick={handleDownloadToml}>
                  <Download size={14} /> {m.modals.downloadToml}
                </Button>
              </DialogFooter>
            </TabsPanel>

            <TabsPanel value="extension">
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
                  <span>{m.modals.extIdLabel}</span>
                  <Input
                    type="text"
                    value={extId}
                    onChange={(e) => setExtId(e.target.value)}
                  />
                  {!idValid && (
                    <small className="text-red-600 text-[11px] font-normal">
                      {m.modals.extIdInvalid}
                    </small>
                  )}
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
                  <span>{m.modals.displayName}</span>
                  <Input
                    type="text"
                    value={extName}
                    onChange={(e) => setExtName(e.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
                  <span>{m.modals.versionLabel}</span>
                  <Input
                    type="text"
                    value={extVersion}
                    onChange={(e) => setExtVersion(e.target.value)}
                  />
                  {!verValid && (
                    <small className="text-red-600 text-[11px] font-normal">
                      {m.modals.versionInvalid}
                    </small>
                  )}
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
                  <span>{m.modals.author}</span>
                  <Input
                    type="text"
                    value={extAuthor}
                    onChange={(e) => setExtAuthor(e.target.value)}
                  />
                </label>
              </div>
              <label className="mt-3 flex flex-col gap-1.5 text-xs font-medium text-foreground">
                <span>{m.modals.description}</span>
                <Input
                  type="text"
                  value={extDesc}
                  onChange={(e) => setExtDesc(e.target.value)}
                />
              </label>
              <p className="tb-hint-box">{m.modals.extHint}</p>
              <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                  {m.modals.close}
                </Button>
                <Button
                  variant="default"
                  disabled={!idValid || !verValid || !extName.trim()}
                  onClick={handleDownloadZip}
                >
                  <Download size={14} /> {m.modals.downloadZip}
                </Button>
              </DialogFooter>
            </TabsPanel>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Save Modal ---------------- */

export function SaveModal({
  state,
  locale,
  onSave,
  onClose,
}: {
  state: BuilderState;
  locale: BuilderLocale;
  onSave: (name: string) => void;
  onClose: () => void;
}) {
  const m = getBuilderMessages(locale);
  const [name, setName] = useState(
    state.meta.id.startsWith("plinth.") ? `${state.meta.name} Custom` : state.meta.name,
  );

  return (
    <Dialog open onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{m.modals.saveTitle}</DialogTitle>
        </DialogHeader>
        <form
          className="p-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) {
              onSave(name.trim());
              onClose();
            }
          }}
        >
          <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
            <span>{m.modals.themeName}</span>
            <Input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <p className="tb-hint-box">{m.modals.saveHint}</p>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              {m.modals.cancel}
            </Button>
            <Button type="submit" variant="default" disabled={!name.trim()}>
              {m.modals.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Contrast Audit Modal ---------------- */

export function ContrastModal({
  state,
  locale,
  onClose,
}: {
  state: BuilderState;
  locale: BuilderLocale;
  onClose: () => void;
}) {
  const m = getBuilderMessages(locale);
  const { errors, warnings, contrast_ratios } = state.diagnostics;

  return (
    <Dialog open onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-w-[680px]">
        <DialogHeader>
          <DialogTitle>{m.modals.contrastTitle}</DialogTitle>
        </DialogHeader>
        <div className="p-4 space-y-3 overflow-y-auto">
          {errors.length > 0 && (
            <div className="rounded-[7px] border border-red-200 bg-red-50 px-2.5 py-2 text-xs text-red-700">
              <div className="font-medium mb-1">
                {formatMsg(m.modals.errors, { count: errors.length })}
              </div>
              {errors.map((err, i) => (
                <div key={i} className="font-mono">{err}</div>
              ))}
            </div>
          )}
          {warnings.length > 0 && (
            <div className="rounded-[7px] border border-amber-200 bg-amber-50 px-2.5 py-2 text-xs text-amber-800">
              <div className="font-medium mb-1">
                {formatMsg(m.modals.warnings, { count: warnings.length })}
              </div>
              {warnings.map((w, i) => (
                <div key={i} className="font-mono">{w}</div>
              ))}
            </div>
          )}
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="tb-ratio-head">
              <span>{m.modals.pair}</span>
              <span>{m.modals.variant}</span>
              <span className="text-right">{m.modals.ratioMin}</span>
              <span className="text-right">{m.modals.status}</span>
            </div>
            <div className="max-h-[300px] overflow-y-auto">
              {contrast_ratios.map((r, i) => {
                const pass = r.ratio >= r.minimum;
                return (
                  <div key={`${r.variant}-${r.pair}-${i}`} className="tb-ratio-row">
                    <span className="font-mono text-[11px] truncate" title={r.pair}>{r.pair}</span>
                    <span className="text-[11px] text-muted-foreground">{r.variant}</span>
                    <span className="font-mono text-[11px] tabular-nums text-right">
                      {r.ratio.toFixed(2)}:1 / {r.minimum.toFixed(1)}
                    </span>
                    <span className="flex justify-end">
                      {pass ? (
                        <Badge variant="success">
                          <CheckCircle2 size={11} /> {m.modals.pass}
                        </Badge>
                      ) : (
                        <Badge variant="destructive">
                          <AlertTriangle size={11} /> {m.modals.low}
                        </Badge>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
