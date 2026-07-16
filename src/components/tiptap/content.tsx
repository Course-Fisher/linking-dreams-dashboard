import DOMPurify from 'dompurify';
import { cn } from "#/lib/utils";

interface RichTextContentProps {
	html: string | null | undefined;
	className?: string;
}

export function RichTextContent({ html, className }: RichTextContentProps) {
	if (!html) return null;

	const sanitizedHtml = DOMPurify.sanitize(html);

	return (
		<div
			className={cn("prose prose-sm dark:prose-invert max-w-none", className)}
			dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
		/>
	);
}

/**
 * Plain-text excerpt of Tiptap HTML — for truncated single/two-line previews
 * (list rows, badges) where rendering markup would break `truncate`/
 * `line-clamp`. Use `RichTextContent` instead wherever the full body renders.
 */
export function stripHtml(html: string | null | undefined): string {
	if (!html) return "";
	return DOMPurify.sanitize(html, { ALLOWED_TAGS: [] }).trim();
}
