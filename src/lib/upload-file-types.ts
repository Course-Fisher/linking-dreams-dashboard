export const DOCUMENT_ACCEPT = [
	".pdf",
	".jpg",
	".jpeg",
	".png",
	".webp",
	".gif",
	".heic",
	".heif",
	".tif",
	".tiff",
	".bmp",
	".doc",
	".docx",
	".xls",
	".xlsx",
	".csv",
	"application/pdf",
	"image/*",
	"application/msword",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	"application/vnd.ms-excel",
	"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	"text/csv",
].join(",");

export const IMAGE_ACCEPT = "image/*";

export const DOCUMENT_ACCEPT_HINT = "PDF, Word, Excel, CSV or image";

const IMAGE_EXTENSIONS =
	/\.(png|jpe?g|gif|webp|avif|svg|bmp|tiff?|heic|heif)(\?|$)/i;

export function isImageUrl(url: string): boolean {
	return IMAGE_EXTENSIONS.test(url);
}

export function fileNameFromUrl(url: string): string | undefined {
	try {
		const path = new URL(url, "https://placeholder.invalid").pathname;
		const last = path.split("/").filter(Boolean).at(-1);
		return last ? decodeURIComponent(last) : undefined;
	} catch {
		return undefined;
	}
}
