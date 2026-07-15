"use client";

import { getRouteApi } from "@tanstack/react-router";
import type { ILesson } from "#/features/instructor/courses/types";
import { LessonAnnouncementsTab } from "#/features/instructor/courses/views/tabs/announcements";
import { LessonAssignmentsTab } from "#/features/instructor/courses/views/tabs/assignments";
import { LessonResourcesTab } from "#/features/instructor/courses/views/tabs/resources";
import {
	DEFAULT_LESSON_BUILDER_TAB,
	LESSON_NAV_ITEMS,
	type LessonNavKey,
	SectionBuilderLayout as SharedSectionBuilderLayout,
} from "#/features/shared/courses/components/section-builder-layout";
import { SectionStudentsPanel } from "#/features/shared/sections/components/section-students-panel";

const routeApi = getRouteApi(
	"/_protected/instructor/courses/$courseId/sections/$sectionId/lessons/$lessonId",
);

interface LessonBuilderLayoutProps {
	lesson: ILesson;
	courseId: string;
	sectionId: string;
}

export function LessonBuilderLayout({
	lesson,
	courseId,
	sectionId,
}: LessonBuilderLayoutProps) {
	const { tab } = routeApi.useSearch();
	const navigate = routeApi.useNavigate();
	const activeNav: LessonNavKey =
		(tab as LessonNavKey) ?? DEFAULT_LESSON_BUILDER_TAB;

	const setActiveNav = (key: LessonNavKey) => {
		navigate({ search: (prev) => ({ ...prev, tab: key }), replace: true });
	};

	const checks = LESSON_NAV_ITEMS.map((item) => ({
		key: item.key,
		label: item.label,
		done: false,
	}));

	function renderContent(key: LessonNavKey) {
		switch (key) {
			case "resources":
				return (
					<LessonResourcesTab
						lessonId={lesson.id}
						courseId={courseId}
						sectionId={sectionId}
					/>
				);
			case "assignments":
				return (
					<LessonAssignmentsTab
						lessonId={lesson.id}
						courseId={courseId}
						sectionId={sectionId}
					/>
				);
			case "announcements":
				return (
					<LessonAnnouncementsTab
						lessonId={lesson.id}
						courseId={courseId}
						sectionId={sectionId}
					/>
				);
			case "students":
				return (
					<SectionStudentsPanel courseId={courseId} sectionId={sectionId} />
				);
			default:
				return null;
		}
	}

	return (
		<SharedSectionBuilderLayout
			title={lesson.title}
			isPublished={lesson.isPublished}
			activeNav={activeNav}
			onNavChange={setActiveNav}
			checks={checks}
			renderContent={renderContent}
			navItems={LESSON_NAV_ITEMS}
			variant="plain"
		/>
	);
}
