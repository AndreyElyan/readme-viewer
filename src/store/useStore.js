import { create } from "zustand";

const DOCS_KEY = "readme-viewer-docs";
const FOLDERS_KEY = "readme-viewer-folders";

function loadDocs() {
  try {
    const raw = localStorage.getItem(DOCS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveDocs(docs) {
  localStorage.setItem(DOCS_KEY, JSON.stringify(docs));
}

function loadFolders() {
  try {
    const raw = localStorage.getItem(FOLDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFolders(folders) {
  localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
}

export const useStore = create((set, get) => ({
  documents: loadDocs(),
  folders: loadFolders(),
  selectedId: null,
  searchQuery: "",
  viewMode: "edit",
  theme: localStorage.getItem("readme-viewer-theme") || "system",
  sidebarOpen: true,

  setSearchQuery: (q) => set({ searchQuery: q }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  setTheme: (theme) => {
    localStorage.setItem("readme-viewer-theme", theme);
    set({ theme });
  },

  selectDocument: (id) => set({ selectedId: id }),

  // --- Documents ---

  addDocument: (doc) => {
    const newDoc = {
      id: crypto.randomUUID(),
      title: doc.title || "Untitled",
      content: doc.content || "",
      type: doc.type || "markdown",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPinned: false,
      folderId: doc.folderId || null,
      tags: [],
      ...doc,
    };
    const docs = [newDoc, ...get().documents];
    saveDocs(docs);
    set({ documents: docs, selectedId: newDoc.id });
    return newDoc;
  },

  updateDocument: (id, updates) => {
    const docs = get().documents.map((d) =>
      d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d
    );
    saveDocs(docs);
    set({ documents: docs });
  },

  deleteDocument: (id) => {
    const docs = get().documents.filter((d) => d.id !== id);
    saveDocs(docs);
    set({
      documents: docs,
      selectedId: get().selectedId === id ? null : get().selectedId,
    });
  },

  togglePin: (id) => {
    const docs = get().documents.map((d) =>
      d.id === id ? { ...d, isPinned: !d.isPinned, updatedAt: new Date().toISOString() } : d
    );
    saveDocs(docs);
    set({ documents: docs });
  },

  moveToFolder: (docId, folderId) => {
    const docs = get().documents.map((d) =>
      d.id === docId ? { ...d, folderId, updatedAt: new Date().toISOString() } : d
    );
    saveDocs(docs);
    set({ documents: docs });
  },

  // --- Folders ---

  addFolder: (name) => {
    const folder = {
      id: crypto.randomUUID(),
      name: name || "New Folder",
      color: randomFolderColor(),
      createdAt: new Date().toISOString(),
      isOpen: true,
    };
    const folders = [...get().folders, folder];
    saveFolders(folders);
    set({ folders });
    return folder;
  },

  updateFolder: (id, updates) => {
    const folders = get().folders.map((f) =>
      f.id === id ? { ...f, ...updates } : f
    );
    saveFolders(folders);
    set({ folders });
  },

  deleteFolder: (id) => {
    const folders = get().folders.filter((f) => f.id !== id);
    // Move docs in this folder back to root
    const docs = get().documents.map((d) =>
      d.folderId === id ? { ...d, folderId: null } : d
    );
    saveFolders(folders);
    saveDocs(docs);
    set({ folders, documents: docs });
  },

  toggleFolderOpen: (id) => {
    const folders = get().folders.map((f) =>
      f.id === id ? { ...f, isOpen: !f.isOpen } : f
    );
    saveFolders(folders);
    set({ folders });
  },

  // --- Getters ---

  getSelectedDocument: () => {
    const { documents, selectedId } = get();
    return documents.find((d) => d.id === selectedId) || null;
  },

  getFilteredDocuments: () => {
    const { documents, searchQuery } = get();
    if (!searchQuery.trim()) return documents;
    const q = searchQuery.toLowerCase();
    return documents.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.content.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
    );
  },
}));

const FOLDER_COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#f43f5e",
  "#f97316", "#eab308", "#22c55e", "#06b6d4",
];

function randomFolderColor() {
  return FOLDER_COLORS[Math.floor(Math.random() * FOLDER_COLORS.length)];
}
