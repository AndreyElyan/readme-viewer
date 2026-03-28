import { useState, useEffect, useRef } from "react";
import { Image, X } from "lucide-react";

export default function ImageUrlDialog({ isOpen, onConfirm, onCancel }) {
  const [url, setUrl] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setUrl("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === "Escape") onCancel();
      if (e.key === "Enter" && url.trim()) {
        e.preventDefault();
        onConfirm(url.trim());
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, url, onConfirm, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-surface-0 border border-border rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-text-primary">
            <Image size={18} />
            <h3 className="text-sm font-semibold">Insert Image</h3>
          </div>
          <button
            onClick={onCancel}
            className="p-1 rounded-lg text-text-tertiary hover:bg-surface-2 hover:text-text-secondary transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <input
          ref={inputRef}
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/image.png"
          className="w-full px-3 py-2 text-sm rounded-xl border border-border bg-surface-1 text-text-primary placeholder:text-text-tertiary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-colors"
        />

        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={onCancel}
            className="px-3 py-1.5 text-xs font-medium rounded-lg text-text-secondary hover:bg-surface-2 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => url.trim() && onConfirm(url.trim())}
            disabled={!url.trim()}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-accent text-white hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Insert
          </button>
        </div>
      </div>
    </div>
  );
}
