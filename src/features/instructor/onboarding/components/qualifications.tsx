import { AwardIcon, BookIcon, BriefcaseIcon, GlobeIcon } from "lucide-react";

export type QualCategory =
	| "education"
	| "experience"
	| "certification"
	| "other";

export interface QualEntry {
	id: string;
	category: QualCategory;
	fields: Record<string, string>;
}

export const QUAL_CATEGORIES: {
	value: QualCategory;
	label: string;
	icon: React.ElementType;
}[] = [
	{ value: "education", label: "Education", icon: BookIcon },
	{ value: "experience", label: "Experience", icon: BriefcaseIcon },
	{ value: "certification", label: "Certification", icon: AwardIcon },
	{ value: "other", label: "Other", icon: GlobeIcon },
];

export const CATEGORY_MAP = Object.fromEntries(
	QUAL_CATEGORIES.map((c) => [c.value, c]),
) as Record<QualCategory, (typeof QUAL_CATEGORIES)[number]>;

export function parseQuals(raw: string | null): QualEntry[] {
	if (!raw) return [];
	try {
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		if (parsed[0] && typeof parsed[0] === "object" && "category" in parsed[0]) {
			return (parsed as QualEntry[]).map((e) => ({
				...e,
				id: e.id ?? crypto.randomUUID(),
			}));
		}
		return (parsed as string[]).map((s) => ({
			id: crypto.randomUUID(),
			category: "other" as QualCategory,
			fields: { description: s },
		}));
	} catch {
		return [];
	}
}

export function qualLabel(entry: QualEntry): string {
	const f = entry.fields;
	if (entry.category === "education")
		return [f.degree, f.institution, f.year].filter(Boolean).join(" · ");
	if (entry.category === "experience")
		return [f.title, f.organization, f.duration].filter(Boolean).join(" · ");
	if (entry.category === "certification")
		return [f.name, f.issuer, f.year].filter(Boolean).join(" · ");
	return f.description || "Other";
}
