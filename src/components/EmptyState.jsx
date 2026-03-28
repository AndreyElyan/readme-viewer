import { useStore } from "../store/useStore";
import {
  FileText,
  Upload,
  Plus,
  PanelLeftOpen,
  GripVertical,
  Keyboard,
  Code,
} from "lucide-react";
import { useRef } from "react";
import { extractMarkdownTitle, extractHtmlTitle } from "../utils/titleExtract";

const HTML_BOILERPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Untitled</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; }
  </style>
</head>
<body>
  <h1>New Document</h1>
  <p>Start writing here...</p>
</body>
</html>`;

export default function EmptyState() {
  const addDocument = useStore((s) => s.addDocument);
  const setViewMode = useStore((s) => s.setViewMode);
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const setSidebarOpen = useStore((s) => s.setSidebarOpen);
  const fileRef = useRef(null);

  function handleFileOpen(e) {
    const files = Array.from(e.target.files);
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = ev.target.result;
        const isHtml = /\.(html|htm)$/i.test(file.name);
        const title =
          (isHtml ? extractHtmlTitle(content) : extractMarkdownTitle(content)) ||
          file.name.replace(/\.(md|markdown|html|htm)$/i, "");
        addDocument({ title, content, type: isHtml ? "html" : "markdown", source: file.name });
        if (isHtml) setViewMode("read");
      };
      reader.readAsText(file);
    }
    e.target.value = "";
  }

  function handleNewMarkdown() {
    addDocument({
      title: "Untitled",
      content: "# New Document\n\nStart writing here...",
      type: "markdown",
    });
    setViewMode("edit");
  }

  function handleNewHtml() {
    addDocument({
      title: "Untitled",
      content: HTML_BOILERPLATE,
      type: "html",
    });
    setViewMode("read");
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6">
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="absolute top-4 left-4 p-1.5 rounded-lg hover:bg-surface-2 text-text-tertiary hover:text-text-secondary transition-colors"
        >
          <PanelLeftOpen size={16} />
        </button>
      )}

      <div className="relative mb-8">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center">
          <FileText size={36} className="text-accent" strokeWidth={1.5} />
        </div>
        <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-surface-0 border-2 border-border flex items-center justify-center">
          <span className="text-xs">📖</span>
        </div>
      </div>

      <h2 className="text-xl font-semibold text-text-primary mb-2">
        Welcome to Readme Viewer
      </h2>
      <p className="text-sm text-text-secondary text-center max-w-sm mb-8 leading-relaxed">
        A beautiful way to view, edit, and organize your Markdown files. Open a file, paste
        content, or drag and drop to get started.
      </p>

      <div className="flex gap-3 mb-10">
        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-2 px-5 py-2.5 bg-surface-2 hover:bg-surface-3 text-text-primary text-sm font-medium rounded-xl transition-colors border border-border hover:border-border-hover"
        >
          <Upload size={16} />
          Open File
        </button>
        <button
          onClick={handleNewMarkdown}
          className="flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-xl transition-colors shadow-sm shadow-accent/20"
        >
          <Plus size={16} />
          New Markdown
        </button>
        <button
          onClick={handleNewHtml}
          className="flex items-center gap-2 px-5 py-2.5 bg-surface-2 hover:bg-surface-3 text-text-primary text-sm font-medium rounded-xl transition-colors border border-border hover:border-border-hover"
        >
          <Code size={16} />
          New HTML
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".md,.markdown,.mdown,.mkd,.txt,.html,.htm"
          multiple
          onChange={handleFileOpen}
          className="hidden"
        />
      </div>

      <div className="flex items-center gap-6 text-[11px] text-text-tertiary">
        <span className="flex items-center gap-1.5">
          <GripVertical size={12} />
          Drag & drop files
        </span>
        <span className="flex items-center gap-1.5">
          <Keyboard size={12} />
          <kbd className="px-1.5 py-0.5 bg-surface-2 rounded text-[10px] font-mono">
            ⌘O
          </kbd>
          to open
        </span>
      </div>
    </div>
  );
}
