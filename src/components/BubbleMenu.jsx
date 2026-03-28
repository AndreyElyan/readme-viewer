import { BubbleMenu as TiptapBubbleMenu } from "@tiptap/react/menus";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Link,
  Heading1,
  Heading2,
  Quote,
} from "lucide-react";
import { useCallback, useState } from "react";

export default function BubbleMenu({ editor }) {
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const toggleLink = useCallback(() => {
    if (editor.isActive("link")) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    setLinkUrl("");
    setShowLinkInput(true);
  }, [editor]);

  const applyLink = useCallback(() => {
    if (linkUrl) {
      editor.chain().focus().setLink({ href: linkUrl }).run();
    }
    setShowLinkInput(false);
    setLinkUrl("");
  }, [editor, linkUrl]);

  const items = [
    {
      icon: Bold,
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: editor.isActive("bold"),
      title: "Bold",
    },
    {
      icon: Italic,
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: editor.isActive("italic"),
      title: "Italic",
    },
    {
      icon: Strikethrough,
      action: () => editor.chain().focus().toggleStrike().run(),
      isActive: editor.isActive("strike"),
      title: "Strikethrough",
    },
    {
      icon: Code,
      action: () => editor.chain().focus().toggleCode().run(),
      isActive: editor.isActive("code"),
      title: "Code",
    },
    "separator",
    {
      icon: Heading1,
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      isActive: editor.isActive("heading", { level: 1 }),
      title: "Heading 1",
    },
    {
      icon: Heading2,
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: editor.isActive("heading", { level: 2 }),
      title: "Heading 2",
    },
    {
      icon: Quote,
      action: () => editor.chain().focus().toggleBlockquote().run(),
      isActive: editor.isActive("blockquote"),
      title: "Quote",
    },
    "separator",
    {
      icon: Link,
      action: toggleLink,
      isActive: editor.isActive("link"),
      title: "Link",
    },
  ];

  return (
    <TiptapBubbleMenu
      editor={editor}
      tippyOptions={{
        duration: 150,
        placement: "top",
      }}
      className="flex items-center gap-0.5 rounded-xl border border-border bg-surface-0 shadow-lg p-1"
    >
      {showLinkInput ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyLink();
          }}
          className="flex items-center gap-1 px-1"
        >
          <input
            type="url"
            placeholder="https://..."
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            autoFocus
            className="text-sm bg-transparent outline-none text-text-primary w-48 px-1 py-0.5"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setShowLinkInput(false);
                setLinkUrl("");
              }
            }}
          />
          <button
            type="submit"
            className="text-xs text-accent font-medium px-2 py-1 rounded-lg hover:bg-accent-soft"
          >
            Apply
          </button>
        </form>
      ) : (
        items.map((item, i) => {
          if (item === "separator") {
            return (
              <div
                key={`sep-${i}`}
                className="w-px h-5 bg-border mx-0.5"
              />
            );
          }
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              onClick={item.action}
              className={`p-1.5 rounded-lg transition-colors ${
                item.isActive
                  ? "bg-accent-soft text-accent"
                  : "text-text-secondary hover:bg-surface-2 hover:text-text-primary"
              }`}
              title={item.title}
            >
              <Icon size={14} />
            </button>
          );
        })
      )}
    </TiptapBubbleMenu>
  );
}
