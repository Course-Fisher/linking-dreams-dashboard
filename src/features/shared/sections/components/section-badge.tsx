import { LayersIcon, PlayCircleIcon, UserIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { useLessonFieldOptions } from "#/features/shared/lessons/hooks";
import { useSectionOptions } from "../hooks";

interface SectionBadgeProps {
	courseId: string;
	/** The item's `sectionId`; null/undefined means course-wide. */
	sectionId?: string | number | null;
	/** The item's `lessonId`; set when `scope` is `"lesson"`. */
	lessonId?: string | number | null;
	/** The item's `scope`, when present, is authoritative over `sectionId`/`lessonId`. */
	scope?: "course" | "section" | "lesson" | "student";
	className?: string;
}

/**
 * A small badge showing whether a course-content item is course-wide ("Course"),
 * scoped to a particular section/lesson (its title), or private to one student.
 * Shared by every entity list so the scoping reads consistently.
 */
export function SectionBadge({
	courseId,
	sectionId,
	lessonId,
	scope,
	className,
}: SectionBadgeProps) {
	const { sections } = useSectionOptions(courseId);
	const lessonOptions = useLessonFieldOptions(courseId);

	if (scope === "student") {
		return (
			<Badge variant="secondary" className={className}>
				<UserIcon className="size-3" />
				Student
			</Badge>
		);
	}

	if (scope === "lesson" || (scope === undefined && lessonId != null)) {
		const lesson = lessonOptions.find((l) => l.value === String(lessonId));
		return (
			<Badge variant="secondary" className={className}>
				<PlayCircleIcon className="size-3" />
				{lesson?.label ?? "Lesson"}
			</Badge>
		);
	}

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
