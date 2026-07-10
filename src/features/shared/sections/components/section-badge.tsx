import { LayersIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { useSectionOptions } from "../hooks";

interface SectionBadgeProps {
	courseId: string;
	/** The item's `sectionId`; null/undefined means course-wide. */
	sectionId?: string | number | null;
	/** The item's `scope`, when present, is authoritative over `sectionId`. */
	scope?: "course" | "section";
	className?: string;
}

/**
 * A small badge showing whether a course-content item is course-wide ("Course")
 * or scoped to a particular section (the section's title). Shared by every
 * entity list so the scoping reads consistently.
 */
export function SectionBadge({
	courseId,
	sectionId,
	scope,
	className,
}: SectionBadgeProps) {
	const { sections } = useSectionOptions(courseId);

	const isCourseWide =
		scope === "course" || sectionId == null || sectionId === "";

	if (isCourseWide) {
		return (
			<Badge variant="outline" className={className}>
				Course
			</Badge>
		);
	}

	const section = sections.find((s) => String(s.id) === String(sectionId));

	return (
		<Badge variant="secondary" className={className}>
			<LayersIcon className="size-3" />
			{section?.title ?? "Section"}
		</Badge>
	);
}
