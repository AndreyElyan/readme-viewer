import { useStore } from "../store/useStore";
import {
  PanelLeftOpen,
  Pencil,
  Eye,
  Pin,
  Download,
  Sun,
  Moon,
  Monitor,
  Copy,
  Check,
  Code,
} from "lucide-react";
import { useState } from "react";

export default function Toolbar({ doc }) {
  const viewMode = useStore((s) => s.viewMode);
  const setViewMode = useStore((s) => s.setViewMode);
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const setSidebarOpen = useStore((s) => s.setSidebarOpen);
  const togglePin = useStore((s) => s.togglePin);
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  const [copied, setCopied] = useState(false);

  const isHtml = doc.type === "html";

  const modes = [
    { key: "edit", icon: isHtml ? Code : Pencil, label: isHtml ? "Code" : "Edit" },
    { key: "read", icon: Eye, label: "Read" },
  ];

  const themes = [
    { key: "light", icon: Sun },
    { key: "system", icon: Monitor },
    { key: "dark", icon: Moon },
  ];

  function handleCopy() {
    navigator.clipboard.writeText(doc.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleExport() {
    const ext = isHtml ? ".html" : ".md";
    const filename = `${doc.title}${ext}`;

    if (window.__TAURI_INTERNALS__) {
      try {
        const { save } = await import("@tauri-apps/plugin-dialog");
        const { writeTextFile } = await import("@tauri-apps/plugin-fs");
        const filePath = await save({
          defaultPath: filename,
          filters: isHtml
            ? [{ name: "HTML", extensions: ["html", "htm"] }]
            : [{ name: "Markdown", extensions: ["md", "markdown"] }],
        });
        if (filePath) {
          await writeTextFile(filePath, doc.content);
        }
      } catch (err) {
        console.error("Export failed:", err);
      }
    } else {
      const mime = isHtml ? "text/html" : "text/markdown";
      const blob = new Blob([doc.content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  return (
    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-surface-1/50 backdrop-blur-sm">
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-1.5 rounded-lg hover:bg-surface-2 text-text-tertiary hover:text-text-secondary transition-colors mr-1"
          title="Open sidebar"
        >
          <PanelLeftOpen size={16} />
        </button>
      )}

      <h2 className="text-sm font-semibold text-text-primary truncate mr-auto">
        {doc.title}
      </h2>

      {/* View mode toggle */}
      <div className="flex items-center bg-surface-2 rounded-xl p-0.5">
        {modes.map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => setViewMode(key)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] text-xs font-medium transition-all ${
              viewMode === key
                ? "bg-surface-0 text-text-primary shadow-sm"
                : "text-text-tertiary hover:text-text-secondary"
            }`}
            title={label}
          >
            <Icon size={13} />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      <div className="w-px h-5 bg-border mx-1" />

      {/* Theme toggle */}
      <div className="flex items-center bg-surface-2 rounded-xl p-0.5">
        {themes.map(({ key, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTheme(key)}
            className={`p-1.5 rounded-[10px] transition-all ${
              theme === key
                ? "bg-surface-0 text-text-primary shadow-sm"
                : "text-text-tertiary hover:text-text-secondary"
            }`}
            title={key}
          >
            <Icon size={13} />
          </button>
        ))}
      </div>

      <div className="w-px h-5 bg-border mx-1" />

      {/* Actions */}
      <button
        onClick={() => togglePin(doc.id)}
        className={`p-1.5 rounded-lg transition-colors ${
          doc.isPinned
            ? "text-amber-500 hover:bg-amber-500/10"
            : "text-text-tertiary hover:bg-surface-2 hover:text-text-secondary"
        }`}
        title={doc.isPinned ? "Unpin" : "Pin"}
      >
        <Pin size={15} className={doc.isPinned ? "fill-current" : ""} />
      </button>

      <button
        onClick={handleCopy}
        className="p-1.5 rounded-lg text-text-tertiary hover:bg-surface-2 hover:text-text-secondary transition-colors"
        title={isHtml ? "Copy HTML" : "Copy markdown"}
      >
        {copied ? (
          <Check size={15} className="text-emerald-500" />
        ) : (
          <Copy size={15} />
        )}
      </button>

      <button
        onClick={handleExport}
        className="p-1.5 rounded-lg text-text-tertiary hover:bg-surface-2 hover:text-text-secondary transition-colors"
        title={isHtml ? "Download .html" : "Download .md"}
      >
        <Download size={15} />
      </button>
    </div>
  );
}
