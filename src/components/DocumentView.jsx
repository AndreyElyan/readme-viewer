import { useStore } from "../store/useStore";
import MarkdownPreview from "./MarkdownPreview";
import NotionEditor from "./NotionEditor";
import HtmlPreview from "./HtmlPreview";
import HtmlCodeEditor from "./HtmlCodeEditor";
import Toolbar from "./Toolbar";

export default function DocumentView() {
  const doc = useStore((s) => s.getSelectedDocument());
  const viewMode = useStore((s) => s.viewMode);
  const updateDocument = useStore((s) => s.updateDocument);

  if (!doc) return null;

  const isHtml = doc.type === "html";

  function handleChange(content) {
    updateDocument(doc.id, { content });
  }

  return (
    <div className="flex flex-col h-full">
      <Toolbar doc={doc} />
      <div className="flex-1 flex min-h-0">
        {isHtml ? (
          viewMode === "edit" ? (
            <HtmlCodeEditor
              key={doc.id}
              content={doc.content}
              onChange={handleChange}
            />
          ) : (
            <div className="flex-1 min-w-0 h-full bg-surface-0">
              <HtmlPreview content={doc.content} />
            </div>
          )
        ) : viewMode === "edit" ? (
          <NotionEditor
            key={doc.id}
            content={doc.content}
            onChange={handleChange}
            editable={true}
          />
        ) : (
          <div
            className="flex-1 min-w-0 h-full overflow-y-auto bg-surface-0"
            data-scroll-container
          >
            <MarkdownPreview content={doc.content} />
          </div>
        )}
      </div>
    </div>
  );
}
