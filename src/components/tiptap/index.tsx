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
}

export { RichTextContent, stripHtml } from "./content";

export function RichTextEditor({
	value,
	onChange,
	onBlur,
}: RichTextEditorProps) {
	const editor = useEditor({
		extensions: [
			StarterKit,
			TextAlign.configure({ types: ["heading", "paragraph"] }),
		],
		editorProps: {
			attributes: {
				class:
					"min-h-[300px] p-4 focus:outline-none prose prose-sm sm:prose dark:prose-invert !w-full !max-w-none",
			},
		},
		content: value || "",
		immediatelyRender: false,
		onUpdate: ({ editor }) => onChange(editor.getHTML()),
		onBlur: () => onBlur?.(),
	});

	// Keep the editor in sync when the value changes externally (e.g. form reset
	// or loading an existing lesson). Guarded so it doesn't clobber the cursor on
	// every keystroke-driven re-render.
	useEffect(() => {
		if (editor && value !== editor.getHTML()) {
			editor.commands.setContent(value || "", { emitUpdate: false });
		}
	}, [value, editor]);

	return (
		<div className="w-full overflow-hidden rounded-lg border border-input dark:bg-input/30">
			<Menubar editor={editor} />
			<EditorContent editor={editor} />
		</div>
	);
}
