"use client";

import type { ISection } from "#/features/instructor/courses/types";
import { SectionBuilderLayout as SharedSectionBuilderLayout } from "#/features/shared/courses/components/section-builder-layout";
import { SectionLessonsPanel } from "../section-lessons-panel";

interface SectionBuilderLayoutProps {
	section: ISection;
}

export function SectionBuilderLayout({ section }: SectionBuilderLayoutProps) {
	return (
		<SharedSectionBuilderLayout
			title={section.title}
			isPublished={section.isPublished}
			variant="plain"
		>
			<SectionLessonsPanel sectionId={section.id} />
		</SharedSectionBuilderLayout>
	);
}
