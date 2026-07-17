"use client";

import { getRouteApi } from "@tanstack/react-router";
import type { ISection } from "#/features/instructor/courses/types";
import {
	DEFAULT_SECTION_BUILDER_TAB,
	type SectionNavKey,
	SectionBuilderLayout as SharedSectionBuilderLayout,
} from "#/features/shared/courses/components/section-builder-layout";
import { SectionStudentsPanel } from "#/features/shared/sections/components/section-students-panel";
import { SectionLessonsPanel } from "../section-lessons-panel";

const routeApi = getRouteApi(
	"/_protected/instructor/courses/$courseId/sections/$sectionId/",
);

interface SectionBuilderLayoutProps {
	section: ISection;
	courseId: string;
}

export function SectionBuilderLayout({
	section,
	courseId,
}: SectionBuilderLayoutProps) {
	const { tab } = routeApi.useSearch();
	const navigate = routeApi.useNavigate();
	const activeNav: SectionNavKey =
		(tab as SectionNavKey) ?? DEFAULT_SECTION_BUILDER_TAB;

	const setActiveNav = (key: SectionNavKey) => {
		navigate({ search: (prev) => ({ ...prev, tab: key }), replace: true });
	};

	function renderContent(key: SectionNavKey) {
		switch (key) {
			case "lessons":
				return (
					<SectionLessonsPanel courseId={courseId} sectionId={section.id} />
				);
			case "students":
				return (
					<SectionStudentsPanel courseId={courseId} sectionId={section.id} />
				);
			default:
				return null;
		}
	}

	return (
		<SharedSectionBuilderLayout
			title={section.title}
			isPublished={section.isPublished}
			activeNav={activeNav}
			onNavChange={setActiveNav}
			renderContent={renderContent}
			variant="plain"
		/>
	);
}
