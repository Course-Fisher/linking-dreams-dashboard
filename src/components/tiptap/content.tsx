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

export function stripHtml(html: string | null | undefined): string {
	if (!html) return "";
	return DOMPurify.sanitize(html, { ALLOWED_TAGS: [] }).trim();
}
