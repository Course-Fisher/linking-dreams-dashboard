import { cn } from "#/lib/utils";

interface RichTextContentProps {
	html: string | null | undefined;
	className?: string;
}

// Renders TipTap-generated HTML with prose typography styles.
// Only use with content from the RichTextEditor — not arbitrary user HTML.
export function RichTextContent({ html, className }: RichTextContentProps) {
	if (!html) return null;
	return (
		<div
			className={cn(
				"prose prose-sm dark:prose-invert max-w-none",
				className,
			)}
			dangerouslySetInnerHTML={{ __html: html }}
		/>
	);
}
