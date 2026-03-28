import { Upload } from "lucide-react";

export default function DragOverlay() {
  return (
    <div className="drag-overlay fixed inset-0 z-50 bg-accent/5 backdrop-blur-sm flex items-center justify-center pointer-events-none">
      <div className="flex flex-col items-center gap-4 p-10 bg-surface-0/90 border-2 border-dashed border-accent rounded-3xl shadow-2xl shadow-accent/10">
        <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center">
          <Upload size={28} className="text-accent" />
        </div>
        <div className="text-center">
          <p className="text-base font-semibold text-text-primary">Drop your Markdown files</p>
          <p className="text-sm text-text-secondary mt-1">.md, .markdown, .txt</p>
        </div>
      </div>
    </div>
  );
}
