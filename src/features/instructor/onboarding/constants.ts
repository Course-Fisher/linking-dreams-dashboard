import {
	AwardIcon,
	BriefcaseIcon,
	FileTextIcon,
	GraduationCapIcon,
	type LucideIcon,
	ScrollTextIcon,
	UserRoundIcon,
} from "lucide-react";
import type { DocumentType } from "./types";

export const onboardingKeys = {
	all: ["instructor", "onboarding"] as const,
	profile: () => [...onboardingKeys.all, "profile"] as const,
};

export const instructorDocumentsKeys = {
	all: ["instructor", "documents"] as const,
	list: () => [...instructorDocumentsKeys.all, "list"] as const,
};

export interface DocumentTypeMeta {
	value: DocumentType;
	label: string;
	description: string;
	icon: LucideIcon;
}

export const DOCUMENT_TYPE_CATEGORIES: DocumentTypeMeta[] = [
	{
		value: "personal",
		label: "Personal",
		description: "Identity documents, citizenship, passport, national ID",
		icon: UserRoundIcon,
	},
	{
		value: "academics",
		label: "Academics",
		description: "Degrees, transcripts, and academic records",
		icon: GraduationCapIcon,
	},
	{
		value: "experience",
		label: "Experience",
		description: "Work experience and employment letters",
		icon: BriefcaseIcon,
	},
	{
		value: "certificates",
		label: "Certificates",
		description: "Teaching licenses and professional certifications",
		icon: ScrollTextIcon,
	},
	{
		value: "awards",
		label: "Awards",
		description: "Awards, recognitions, and achievements",
		icon: AwardIcon,
	},
	{
		value: "other",
		label: "Other",
		description: "Any other supporting document",
		icon: FileTextIcon,
	},
];

export const DOCUMENT_EXTENSIONS = [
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
] as const;

export const DOCUMENT_ACCEPT = [
	"image/*",
	"application/pdf",
	...DOCUMENT_EXTENSIONS,
].join(",");

export const DOCUMENT_ACCEPT_LABEL = "Image, PDF, Word, Excel, or CSV";

export const MAX_DOCUMENT_SIZE_MB = 10;

export function isAcceptedDocumentFile(file: File) {
	if (file.type.startsWith("image/")) return true;
	const name = file.name.toLowerCase();
	return DOCUMENT_EXTENSIONS.some((ext) => name.endsWith(ext));
}

export const DOCUMENT_TYPE_MAP: Record<DocumentType, DocumentTypeMeta> =
	Object.fromEntries(
		DOCUMENT_TYPE_CATEGORIES.map((c) => [c.value, c]),
	) as Record<DocumentType, DocumentTypeMeta>;
