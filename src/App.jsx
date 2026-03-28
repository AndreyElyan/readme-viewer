import { useEffect, useCallback } from "react";
import { useStore } from "./store/useStore";
import Sidebar from "./components/Sidebar";
import DocumentView from "./components/DocumentView";
import EmptyState from "./components/EmptyState";
import DragOverlay from "./components/DragOverlay";
import { useDragDrop } from "./hooks/useDragDrop";
import { useTheme } from "./hooks/useTheme";
import { extractMarkdownTitle, extractHtmlTitle } from "./utils/titleExtract";

export default function App() {
  const selectedId = useStore((s) => s.selectedId);
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const addDocument = useStore((s) => s.addDocument);
  const setViewMode = useStore((s) => s.setViewMode);

  useTheme();
  const { isDragging, dragHandlers } = useDragDrop((files) => {
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target.result;
        const isHtml = /\.(html|htm)$/i.test(file.name);
        const title =
          (isHtml ? extractHtmlTitle(content) : extractMarkdownTitle(content)) ||
          file.name.replace(/\.(md|markdown|html|htm)$/i, "");
        addDocument({ title, content, type: isHtml ? "html" : "markdown", source: file.name });
        if (isHtml) setViewMode("read");
      };
      reader.readAsText(file);
    }
  });

  const handleKeyboard = useCallback(
    (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "o") {
        e.preventDefault();
        document.getElementById("file-input")?.click();
      }
    },
    []
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyboard);
    return () => window.removeEventListener("keydown", handleKeyboard);
  }, [handleKeyboard]);

  return (
    <div className="h-full flex overflow-hidden" {...dragHandlers}>
      {sidebarOpen && <Sidebar />}
      <main className="flex-1 flex flex-col min-w-0 h-full">
        {selectedId ? <DocumentView /> : <EmptyState />}
      </main>
      {isDragging && <DragOverlay />}
    </div>
  );
}

