import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { TaskList } from "@tiptap/extension-task-list";
import { TaskItem } from "@tiptap/extension-task-item";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { Image } from "@tiptap/extension-image";
import { Markdown } from "tiptap-markdown";
import { common, createLowlight } from "lowlight";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import BubbleMenu from "./BubbleMenu";
import { createSlashCommand, SlashCommandMenu } from "./SlashCommand";
import ImageUrlDialog from "./ImageUrlDialog";

const lowlight = createLowlight(common);

export default function NotionEditor({ content, onChange, editable = true }) {
  const debounceRef = useRef(null);
  const isInternalUpdate = useRef(false);
  const [slashMenuState, setSlashMenuState] = useState({
    visible: false,
    items: [],
    command: null,
    clientRect: null,
    selectedIndex: 0,
  });
  const [imageDialog, setImageDialog] = useState({ open: false, pending: null });

  const handleImageRequest = useCallback((pending) => {
    setImageDialog({ open: true, pending });
  }, []);

  const handleImageConfirm = useCallback((url) => {
    const { pending } = imageDialog;
    if (pending) {
      pending.command({ editor: pending.editor, range: pending.range, imageUrl: url });
    }
    setImageDialog({ open: false, pending: null });
  }, [imageDialog]);

  const handleImageCancel = useCallback(() => {
    setImageDialog({ open: false, pending: null });
  }, []);

  const slashCommand = useMemo(
    () => createSlashCommand(setSlashMenuState, handleImageRequest),
    [handleImageRequest]
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3, 4, 5, 6] },
      }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === "heading") {
            return `Heading ${node.attrs.level}`;
          }
          return 'Type "/" for commands...';
        },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Table.configure({ resizable: false }),
      TableRow,
      TableCell,
      TableHeader,
      CodeBlockLowlight.configure({ lowlight }),
      Image.configure({ inline: false }),
      Markdown.configure({
        html: true,
        tightLists: true,
        bulletListMarker: "-",
        transformPastedText: true,
        transformCopiedText: true,
      }),
      slashCommand,
    ],
    content,
    editable,
    editorProps: {
      attributes: {
        class:
          "prose prose-slate dark:prose-invert max-w-none outline-none min-h-full p-8 prose-headings:scroll-mt-4 prose-a:text-accent prose-a:no-underline hover:prose-a:underline prose-pre:bg-surface-1 prose-pre:border prose-pre:border-border",
      },
    },
    onUpdate: ({ editor }) => {
      isInternalUpdate.current = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        const md = editor.storage.markdown.getMarkdown();
        onChange?.(md);
        isInternalUpdate.current = false;
      }, 300);
    },
    parseOptions: {
      preserveWhitespace: "full",
    },
  });

  // Sync external content changes (e.g. switching documents)
  useEffect(() => {
    if (!editor || isInternalUpdate.current) return;
    const currentMd = editor.storage.markdown?.getMarkdown() || "";
    if (content !== currentMd) {
      editor.commands.setContent(content || "");
    }
  }, [content, editor]);

  // Update editable state
  useEffect(() => {
    if (editor) {
      editor.setEditable(editable);
    }
  }, [editable, editor]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  if (!editor) return null;

  return (
    <div
      className="flex-1 min-h-0 overflow-y-auto bg-surface-0"
      data-scroll-container
    >
      {editable && <BubbleMenu editor={editor} />}
      <EditorContent editor={editor} className="min-h-full" />
      {editable && (
        <SlashCommandMenu
          state={slashMenuState}
          setState={setSlashMenuState}
        />
      )}
      <ImageUrlDialog
        isOpen={imageDialog.open}
        onConfirm={handleImageConfirm}
        onCancel={handleImageCancel}
      />
    </div>
  );
}
