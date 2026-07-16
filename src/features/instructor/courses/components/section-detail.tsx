"use client";

import type { ISection } from "#/features/instructor/courses/types";
import { CourseAnnouncementsTab } from "#/features/instructor/courses/views/tabs/announcements";
import { CourseAssignmentsTab } from "#/features/instructor/courses/views/tabs/assignments";
import { CourseResourcesTab } from "#/features/instructor/courses/views/tabs/resources";
import { SectionDetailShell } from "#/features/shared/courses/components/section-detail-shell";
import { SectionLessonsPanel } from "./section-lessons-panel";

interface SectionDetailProps {
	section: ISection;
	courseId: string;
	onBack: () => void;
}

export function SectionDetail({
	section,
	courseId,
	onBack,
}: SectionDetailProps) {
	return (
		<SectionDetailShell
			title={section.title}
			description={section.description}
			isPublished={section.isPublished}
			onBack={onBack}
			lessonsSlot={<SectionLessonsPanel sectionId={section.id} />}
			announcementsSlot={
				<CourseAnnouncementsTab courseId={courseId} sectionId={section.id} />
			}
			resourcesSlot={
				<CourseResourcesTab courseId={courseId} sectionId={section.id} />
			}
			assignmentsSlot={
				<CourseAssignmentsTab courseId={courseId} sectionId={section.id} />
			}
		/>
	);
}
