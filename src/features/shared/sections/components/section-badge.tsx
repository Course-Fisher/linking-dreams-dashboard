import { LayersIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { useSectionOptions } from "../hooks";

interface SectionBadgeProps {
	courseId: string;
	sectionId?: string | number | null;
	scope?: "course" | "section";
	className?: string;
}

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
