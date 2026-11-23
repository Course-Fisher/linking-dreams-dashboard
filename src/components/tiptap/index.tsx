"use client";

import TextAlign from "@tiptap/extension-text-align";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";

import { Menubar } from "./menubar";

interface RichTextEditorProps {
	value: string;
	onChange: (value: string) => void;
	onBlur?: () => void;
	minHeightClassName?: string;
}

export { RichTextContent, stripHtml } from "./content";
export { ExpandableRichText } from "./expandable-content";

export function RichTextEditor({
	value,
	onChange,
	onBlur,
	minHeightClassName = "min-h-[300px]",
}: RichTextEditorProps) {
	const editor = useEditor({
		extensions: [
			StarterKit,
			TextAlign.configure({ types: ["heading", "paragraph"] }),
		],
		editorProps: {
			attributes: {
				class: `${minHeightClassName} p-4 focus:outline-none prose prose-sm dark:prose-invert !w-full !max-w-none`,
			},
		},
		content: value || "",
		immediatelyRender: false,
		onUpdate: ({ editor }) => onChange(editor.getHTML()),
		onBlur: () => onBlur?.(),
	});

	useEffect(() => {
		if (editor && value !== editor.getHTML()) {
			editor.commands.setContent(value || "", { emitUpdate: false });
		}
	}, [value, editor]);

	return (
		<div className="w-full overflow-hidden rounded-lg border border-input focus-within:ring-2 focus-within:ring-ring/50 dark:bg-input/30">
			<Menubar editor={editor} />
			<EditorContent editor={editor} />
		</div>
	);
}
