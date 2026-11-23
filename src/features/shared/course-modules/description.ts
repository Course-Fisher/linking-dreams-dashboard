const HTML_TAG = /<\/?[a-z][\s\S]*>/i;

function escapeHtml(text: string) {
	return text
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;");
}

// Descriptions saved before the rich text editor are plain text with line breaks.
export function toEditorHtml(value: string | null | undefined): string {
	if (!value) return "";
	if (HTML_TAG.test(value)) return value;

	return value
		.trim()
		.split(/\n{2,}/)
		.map(
			(paragraph) => `<p>${escapeHtml(paragraph).replaceAll("\n", "<br>")}</p>`,
		)
		.join("");
}
