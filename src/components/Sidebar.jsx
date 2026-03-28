import { useStore } from "../store/useStore";
import {
  Search,
  FileText,
  Pin,
  PanelLeftClose,
  Plus,
  Upload,
  Trash2,
  Clock,
  FolderPlus,
  FolderOpen,
  FolderClosed,
  ChevronRight,
  ChevronDown,
  Pencil,
  FolderInput,
  MoreHorizontal,
  X,
  Check,
  Code,
} from "lucide-react";
import { useRef, useState } from "react";
import { extractMarkdownTitle, extractHtmlTitle } from "../utils/titleExtract";

export default function Sidebar() {
  const docs = useStore((s) => s.getFilteredDocuments());
  const folders = useStore((s) => s.folders);
  const selectedId = useStore((s) => s.selectedId);
  const searchQuery = useStore((s) => s.searchQuery);
  const setSearchQuery = useStore((s) => s.setSearchQuery);
  const selectDocument = useStore((s) => s.selectDocument);
  const addDocument = useStore((s) => s.addDocument);
  const deleteDocument = useStore((s) => s.deleteDocument);
  const togglePin = useStore((s) => s.togglePin);
  const setSidebarOpen = useStore((s) => s.setSidebarOpen);
  const addFolder = useStore((s) => s.addFolder);
  const moveToFolder = useStore((s) => s.moveToFolder);
  const fileRef = useRef(null);

  const pinned = docs.filter((d) => d.isPinned);
  const rootDocs = docs.filter((d) => !d.isPinned && !d.folderId);
  const isSearching = searchQuery.trim().length > 0;

  const [showNewMenu, setShowNewMenu] = useState(false);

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
        if (isHtml) useStore.getState().setViewMode("read");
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
    useStore.getState().setViewMode("edit");
    setShowNewMenu(false);
  }

  function handleNewHtml() {
    addDocument({
      title: "Untitled",
      content: `<!DOCTYPE html>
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
</html>`,
      type: "html",
    });
    useStore.getState().setViewMode("read");
    setShowNewMenu(false);
  }

  function handleNewFolder() {
    addFolder("New Folder");
  }

  // When searching, show flat list
  const searchResults = isSearching ? docs : null;

  return (
    <aside className="w-72 h-full flex flex-col border-r border-border bg-surface-1 shrink-0">
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b border-border">
        <h1 className="text-sm font-semibold text-text-primary tracking-tight flex items-center gap-2">
          <FileText size={18} className="text-accent" />
          Readme Viewer
        </h1>
        <button
          onClick={() => setSidebarOpen(false)}
          className="p-1.5 rounded-lg hover:bg-surface-2 text-text-tertiary hover:text-text-secondary transition-colors"
          title="Close sidebar"
        >
          <PanelLeftClose size={16} />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pt-3">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
          />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-surface-2 border border-transparent focus:border-accent/40 focus:bg-surface-0 rounded-xl outline-none transition-all placeholder:text-text-tertiary"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="px-3 pt-3 flex gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-surface-2 hover:bg-surface-3 rounded-xl transition-colors text-text-secondary"
        >
          <Upload size={14} />
          Open
        </button>
        <div className="relative flex-1">
          <button
            onClick={() => setShowNewMenu(!showNewMenu)}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-accent text-white hover:bg-accent-hover rounded-xl transition-colors"
          >
            <Plus size={14} />
            New
          </button>
          {showNewMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowNewMenu(false)}
              />
              <div className="absolute left-0 top-10 z-20 bg-surface-0 border border-border rounded-xl shadow-lg py-1 min-w-[160px]">
                <button
                  onClick={handleNewMarkdown}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-text-secondary hover:bg-surface-2 transition-colors"
                >
                  <FileText size={12} />
                  New Markdown
                </button>
                <button
                  onClick={handleNewHtml}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-text-secondary hover:bg-surface-2 transition-colors"
                >
                  <Code size={12} />
                  New HTML
                </button>
              </div>
            </>
          )}
        </div>
        <button
          onClick={handleNewFolder}
          className="flex items-center justify-center px-2.5 py-2 text-xs font-medium bg-surface-2 hover:bg-surface-3 rounded-xl transition-colors text-text-secondary"
          title="New Folder"
        >
          <FolderPlus size={14} />
        </button>
        <input
          ref={fileRef}
          id="file-input"
          type="file"
          accept=".md,.markdown,.mdown,.mkd,.txt,.html,.htm"
          multiple
          onChange={handleFileOpen}
          className="hidden"
        />
      </div>

      {/* Document List */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
        {searchResults ? (
          // Flat search results
          <>
            <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
              {searchResults.length} result{searchResults.length !== 1 ? "s" : ""}
            </p>
            {searchResults.map((doc) => (
              <DocRow
                key={doc.id}
                doc={doc}
                selected={doc.id === selectedId}
                onSelect={() => selectDocument(doc.id)}
                onDelete={() => deleteDocument(doc.id)}
                onTogglePin={() => togglePin(doc.id)}
                folders={folders}
                onMoveToFolder={(folderId) => moveToFolder(doc.id, folderId)}
              />
            ))}
            {searchResults.length === 0 && (
              <div className="px-3 py-8 text-center">
                <Search size={32} className="mx-auto text-text-tertiary/40 mb-2" />
                <p className="text-xs text-text-tertiary">No documents found</p>
              </div>
            )}
          </>
        ) : (
          // Organized view: pinned → folders → root docs
          <>
            {/* Pinned */}
            {pinned.length > 0 && (
              <>
                <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
                  Pinned
                </p>
                {pinned.map((doc) => (
                  <DocRow
                    key={doc.id}
                    doc={doc}
                    selected={doc.id === selectedId}
                    onSelect={() => selectDocument(doc.id)}
                    onDelete={() => deleteDocument(doc.id)}
                    onTogglePin={() => togglePin(doc.id)}
                    folders={folders}
                    onMoveToFolder={(folderId) => moveToFolder(doc.id, folderId)}
                  />
                ))}
                <div className="my-2 border-b border-border" />
              </>
            )}

            {/* Folders */}
            {folders.map((folder) => {
              const folderDocs = docs.filter(
                (d) => d.folderId === folder.id && !d.isPinned
              );
              return (
                <FolderRow
                  key={folder.id}
                  folder={folder}
                  docs={folderDocs}
                  selectedId={selectedId}
                  onSelectDoc={selectDocument}
                  onDeleteDoc={deleteDocument}
                  onTogglePin={togglePin}
                  allFolders={folders}
                  onMoveToFolder={moveToFolder}
                />
              );
            })}

            {/* Root documents */}
            {rootDocs.length > 0 && (
              <>
                {(folders.length > 0 || pinned.length > 0) && (
                  <p className="px-2 py-1 mt-1 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
                    Documents
                  </p>
                )}
                {rootDocs.map((doc) => (
                  <DocRow
                    key={doc.id}
                    doc={doc}
                    selected={doc.id === selectedId}
                    onSelect={() => selectDocument(doc.id)}
                    onDelete={() => deleteDocument(doc.id)}
                    onTogglePin={() => togglePin(doc.id)}
                    folders={folders}
                    onMoveToFolder={(folderId) => moveToFolder(doc.id, folderId)}
                  />
                ))}
              </>
            )}

            {/* Empty state */}
            {docs.length === 0 && folders.length === 0 && (
              <div className="px-3 py-8 text-center">
                <FileText size={32} className="mx-auto text-text-tertiary/40 mb-2" />
                <p className="text-xs text-text-tertiary">No documents yet</p>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}

function FolderRow({
  folder,
  docs,
  selectedId,
  onSelectDoc,
  onDeleteDoc,
  onTogglePin,
  allFolders,
  onMoveToFolder,
}) {
  const toggleFolderOpen = useStore((s) => s.toggleFolderOpen);
  const updateFolder = useStore((s) => s.updateFolder);
  const deleteFolder = useStore((s) => s.deleteFolder);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(folder.name);
  const [showMenu, setShowMenu] = useState(false);
  const inputRef = useRef(null);

  function handleRename() {
    const trimmed = editName.trim();
    if (trimmed) {
      updateFolder(folder.id, { name: trimmed });
    }
    setIsEditing(false);
  }

  function startEditing() {
    setEditName(folder.name);
    setIsEditing(true);
    setShowMenu(false);
    setTimeout(() => inputRef.current?.select(), 0);
  }

  const FolderIcon = folder.isOpen ? FolderOpen : FolderClosed;
  const ChevronIcon = folder.isOpen ? ChevronDown : ChevronRight;

  return (
    <div className="mb-0.5">
      {/* Folder header */}
      <div
        className="group flex items-center gap-1.5 px-2 py-1.5 rounded-xl cursor-pointer hover:bg-surface-2 transition-colors"
        onClick={() => !isEditing && toggleFolderOpen(folder.id)}
      >
        <ChevronIcon size={12} className="text-text-tertiary shrink-0" />
        <FolderIcon size={14} style={{ color: folder.color }} className="shrink-0" />

        {isEditing ? (
          <form
            className="flex-1 flex items-center gap-1 min-w-0"
            onSubmit={(e) => {
              e.preventDefault();
              handleRename();
            }}
          >
            <input
              ref={inputRef}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleRename}
              onKeyDown={(e) => e.key === "Escape" && setIsEditing(false)}
              onClick={(e) => e.stopPropagation()}
              className="flex-1 min-w-0 text-xs font-medium bg-surface-0 border border-accent/40 rounded-md px-1.5 py-0.5 outline-none"
              autoFocus
            />
          </form>
        ) : (
          <span className="flex-1 text-xs font-medium text-text-primary truncate">
            {folder.name}
          </span>
        )}

        <span className="text-[10px] text-text-tertiary tabular-nums">
          {docs.length}
        </span>

        {/* Folder actions */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-0.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-surface-3 text-text-tertiary hover:text-text-secondary transition-all"
          >
            <MoreHorizontal size={12} />
          </button>

          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute right-0 top-6 z-20 bg-surface-0 border border-border rounded-xl shadow-lg py-1 min-w-[140px]">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    startEditing();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-text-secondary hover:bg-surface-2 transition-colors"
                >
                  <Pencil size={12} />
                  Rename
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteFolder(folder.id);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-danger hover:bg-danger-soft transition-colors"
                >
                  <Trash2 size={12} />
                  Delete folder
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Folder contents */}
      {folder.isOpen && (
        <div className="ml-3 pl-2.5 border-l border-border/60 space-y-0.5 mt-0.5">
          {docs.map((doc) => (
            <DocRow
              key={doc.id}
              doc={doc}
              selected={doc.id === selectedId}
              onSelect={() => onSelectDoc(doc.id)}
              onDelete={() => onDeleteDoc(doc.id)}
              onTogglePin={() => onTogglePin(doc.id)}
              folders={allFolders}
              onMoveToFolder={(folderId) => onMoveToFolder(doc.id, folderId)}
              compact
            />
          ))}
          {docs.length === 0 && (
            <p className="text-[11px] text-text-tertiary py-2 px-2 italic">
              Empty folder
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function DocRow({
  doc,
  selected,
  onSelect,
  onDelete,
  onTogglePin,
  folders,
  onMoveToFolder,
  compact,
}) {
  const [showMoveMenu, setShowMoveMenu] = useState(false);

  function timeAgo(dateStr) {
    const seconds = Math.floor((Date.now() - new Date(dateStr)) / 1000);
    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }

  return (
    <div
      onClick={onSelect}
      className={`group flex items-start gap-2 px-3 ${compact ? "py-1.5" : "py-2.5"} rounded-xl cursor-pointer transition-all ${
        selected
          ? "bg-accent/10 border border-accent/20"
          : "border border-transparent hover:bg-surface-2"
      }`}
    >
      <div className={`${compact ? "mt-0" : "mt-0.5"} shrink-0`}>
        {doc.isPinned ? (
          <Pin size={compact ? 12 : 14} className="text-amber-500 fill-amber-500" />
        ) : doc.type === "html" ? (
          <Code size={compact ? 12 : 14} className="text-text-tertiary" />
        ) : (
          <FileText size={compact ? 12 : 14} className="text-text-tertiary" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className={`${compact ? "text-xs" : "text-sm"} font-medium truncate ${
            selected ? "text-accent" : "text-text-primary"
          }`}
        >
          {doc.title}
        </p>
        {!compact && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <Clock size={10} className="text-text-tertiary shrink-0" />
            <span className="text-[11px] text-text-tertiary truncate">
              {timeAgo(doc.updatedAt)}
            </span>
          </div>
        )}
      </div>
      <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin();
          }}
          className="p-1 rounded-md hover:bg-surface-3 text-text-tertiary hover:text-amber-500 transition-colors"
          title={doc.isPinned ? "Unpin" : "Pin"}
        >
          <Pin size={12} className={doc.isPinned ? "fill-current" : ""} />
        </button>

        {/* Move to folder */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMoveMenu(!showMoveMenu);
            }}
            className="p-1 rounded-md hover:bg-surface-3 text-text-tertiary hover:text-text-secondary transition-colors"
            title="Move to folder"
          >
            <FolderInput size={12} />
          </button>

          {showMoveMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMoveMenu(false);
                }}
              />
              <div className="absolute right-0 top-6 z-20 bg-surface-0 border border-border rounded-xl shadow-lg py-1 min-w-[150px]">
                {doc.folderId && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveToFolder(null);
                      setShowMoveMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-text-secondary hover:bg-surface-2 transition-colors"
                  >
                    <X size={12} />
                    Remove from folder
                  </button>
                )}
                {folders.map((f) => (
                  <button
                    key={f.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveToFolder(f.id);
                      setShowMoveMenu(false);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-surface-2 transition-colors ${
                      doc.folderId === f.id
                        ? "text-accent font-medium"
                        : "text-text-secondary"
                    }`}
                  >
                    <FolderClosed size={12} style={{ color: f.color }} />
                    {f.name}
                    {doc.folderId === f.id && <Check size={11} className="ml-auto" />}
                  </button>
                ))}
                {folders.length === 0 && (
                  <p className="px-3 py-1.5 text-[11px] text-text-tertiary italic">
                    No folders yet
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1 rounded-md hover:bg-danger-soft text-text-tertiary hover:text-danger transition-colors"
          title="Delete"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}
