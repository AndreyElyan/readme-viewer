import { Extension } from "@tiptap/core";
import Suggestion from "@tiptap/suggestion";
import { useRef } from "react";
import { createPortal } from "react-dom";
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Minus,
  Table,
  Image,
  Type,
} from "lucide-react";

const COMMANDS = [
  {
    title: "Text",
    icon: Type,
    description: "Plain text block",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setParagraph().run();
    },
  },
  {
    title: "Heading 1",
    icon: Heading1,
    description: "Large heading",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run();
    },
  },
  {
    title: "Heading 2",
    icon: Heading2,
    description: "Medium heading",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run();
    },
  },
  {
    title: "Heading 3",
    icon: Heading3,
    description: "Small heading",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run();
    },
  },
  {
    title: "Bullet List",
    icon: List,
    description: "Unordered list",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBulletList().run();
    },
  },
  {
    title: "Numbered List",
    icon: ListOrdered,
    description: "Ordered list",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleOrderedList().run();
    },
  },
  {
    title: "Task List",
    icon: CheckSquare,
    description: "Checklist with toggles",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleTaskList().run();
    },
  },
  {
    title: "Quote",
    icon: Quote,
    description: "Block quote",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setBlockquote().run();
    },
  },
  {
    title: "Code Block",
    icon: Code,
    description: "Code with syntax highlighting",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setCodeBlock().run();
    },
  },
  {
    title: "Divider",
    icon: Minus,
    description: "Horizontal rule",
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHorizontalRule().run();
    },
  },
  {
    title: "Table",
    icon: Table,
    description: "Insert a table",
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
        .run();
    },
  },
  {
    title: "Image",
    icon: Image,
    description: "Embed an image via URL",
    needsImageUrl: true,
    command: ({ editor, range, imageUrl }) => {
      if (imageUrl) {
        editor.chain().focus().deleteRange(range).setImage({ src: imageUrl }).run();
      }
    },
  },
];

// Creates the slash command extension with a setState callback
// onImageRequest is called when the Image command is selected, to open a dialog
export function createSlashCommand(setMenuState, onImageRequest) {
  // Store latest props outside React for synchronous access from onKeyDown
  let latestProps = { items: [], command: null };
  let selectedIndex = 0;

  return Extension.create({
    name: "slashCommand",

    addProseMirrorPlugins() {
      return [
        Suggestion({
          editor: this.editor,
          char: "/",
          startOfLine: false,
          items: ({ query }) => {
            return COMMANDS.filter((item) =>
              item.title.toLowerCase().includes(query.toLowerCase())
            );
          },
          command: ({ editor, range, props: item }) => {
            if (item.needsImageUrl && onImageRequest) {
              onImageRequest({ editor, range, command: item.command });
            } else {
              item.command({ editor, range });
            }
          },
          render: () => {
            return {
              onStart: (props) => {
                latestProps = props;
                selectedIndex = 0;
                setMenuState({
                  visible: true,
                  items: props.items,
                  command: props.command,
                  clientRect: props.clientRect,
                  selectedIndex: 0,
                });
              },
              onUpdate: (props) => {
                latestProps = props;
                selectedIndex = 0;
                setMenuState({
                  visible: true,
                  items: props.items,
                  command: props.command,
                  clientRect: props.clientRect,
                  selectedIndex: 0,
                });
              },
              onKeyDown: ({ event }) => {
                if (event.key === "Escape") {
                  setMenuState((prev) => ({ ...prev, visible: false }));
                  return true;
                }
                if (event.key === "ArrowUp") {
                  const len = latestProps.items?.length || 1;
                  selectedIndex = (selectedIndex - 1 + len) % len;
                  setMenuState((prev) => ({
                    ...prev,
                    selectedIndex,
                  }));
                  return true;
                }
                if (event.key === "ArrowDown") {
                  const len = latestProps.items?.length || 1;
                  selectedIndex = (selectedIndex + 1) % len;
                  setMenuState((prev) => ({
                    ...prev,
                    selectedIndex,
                  }));
                  return true;
                }
                if (event.key === "Enter") {
                  const item = latestProps.items?.[selectedIndex];
                  if (item && latestProps.command) {
                    latestProps.command(item);
                  }
                  setMenuState((prev) => ({ ...prev, visible: false }));
                  return true;
                }
                return false;
              },
              onExit: () => {
                setMenuState((prev) => ({ ...prev, visible: false }));
              },
            };
          },
        }),
      ];
    },
  });
}

export function SlashCommandMenu({ state, setState }) {
  const menuRef = useRef(null);

  if (!state.visible || !state.items?.length) return null;

  let top = 0;
  let left = 0;
  if (state.clientRect) {
    const rect = state.clientRect();
    if (rect) {
      const menuHeight = 320;
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom;
      top =
        spaceBelow < menuHeight
          ? Math.max(8, rect.top - menuHeight - 8)
          : rect.bottom + 8;
      left = Math.min(rect.left, window.innerWidth - 272);
    }
  }

  return createPortal(
    <div
      ref={menuRef}
      className="fixed z-50 w-64 max-h-72 overflow-y-auto rounded-xl border border-border bg-surface-0 shadow-lg p-1"
      style={{ top, left }}
    >
      {state.items.map((item, index) => {
        const Icon = item.icon;
        return (
          <button
            key={item.title}
            onClick={() => {
              state.command(item);
              setState((prev) => ({ ...prev, visible: false }));
            }}
            className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-left text-sm transition-colors ${
              index === state.selectedIndex
                ? "bg-accent-soft text-accent"
                : "text-text-primary hover:bg-surface-2"
            }`}
            onMouseEnter={() =>
              setState((prev) => ({ ...prev, selectedIndex: index }))
            }
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-surface-2 shrink-0">
              <Icon size={16} />
            </div>
            <div>
              <div className="font-medium">{item.title}</div>
              <div className="text-xs text-text-tertiary">
                {item.description}
              </div>
            </div>
          </button>
        );
      })}
    </div>,
    document.body
  );
}
