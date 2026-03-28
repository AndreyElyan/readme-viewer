export default function HtmlCodeEditor({ content, onChange }) {
  return (
    <div className="flex-1 min-w-0 h-full overflow-hidden bg-surface-0">
      <textarea
        value={content}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        className="w-full h-full resize-none bg-transparent text-text-primary font-mono text-sm leading-relaxed p-6 outline-none"
        placeholder="<!DOCTYPE html>&#10;<html>&#10;<head><title>Untitled</title></head>&#10;<body>&#10;  <h1>Hello</h1>&#10;</body>&#10;</html>"
      />
    </div>
  );
}
