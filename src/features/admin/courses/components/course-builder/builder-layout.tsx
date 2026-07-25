"use client";

import { getRouteApi } from "@tanstack/react-router";
import {
	BookOpenIcon,
	FileTextIcon,
	GridIcon,
	ImageIcon,
	LightbulbIcon,
	ListTodoIcon,
	SlidersHorizontalIcon,
	SplitIcon,
	TagIcon,
	VideoIcon,
} from "lucide-react";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { ModuleMatrix } from "#/features/admin/course-modules/components/module-matrix";
import {
	ModulesPage,
	PriceSplitsPage,
} from "#/features/admin/course-modules/views";
import {
	BasicInfoTab,
	DetailsTab,
	MediaTab,
	PricingTab,
	RequirementsTab,
	WhatYouWillLearnTab,
} from "#/features/admin/courses/components/course-form/tab-forms";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import { CourseSectionTab } from "#/features/admin/courses/views/tabs/sections";
import {
	type CourseBuilderNavGroup,
	CourseBuilderLayout as SharedCourseBuilderLayout,
} from "#/features/shared/courses/components/course-builder-layout";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { DEFAULT_COURSE_BUILDER_TAB } from "./builder-tabs";

const routeApi = getRouteApi("/_protected/admin/courses/$courseId/edit");

interface CourseBuilderLayoutProps {
	course: ICourse;
	courseId: string;
}

const NAV_GROUPS = [
	{
		label: "Course",
		items: [
			{ key: "basics", label: "Basics", icon: FileTextIcon },
			{ key: "details", label: "Details", icon: SlidersHorizontalIcon },
			{ key: "whatYouWillLearn", label: "Outcomes", icon: LightbulbIcon },
			{ key: "requirements", label: "Requirements", icon: ListTodoIcon },
			{ key: "media", label: "Media", icon: ImageIcon },
			{ key: "pricing", label: "Pricing", icon: TagIcon },
		],
	},
	{
		label: "Content",
		items: [
			{ key: "curriculum", label: "Curriculum", icon: BookOpenIcon },
			{ key: "liveClasses", label: "Live Classes", icon: VideoIcon },
			{ key: "priceSplits", label: "Price Settlements", icon: SplitIcon },
		],
	},
	{
		label: "Insights",
		items: [
			{ key: "moduleMatrix", label: "Attendance & Payments", icon: GridIcon },
		],
	},
] as const satisfies readonly CourseBuilderNavGroup<string>[];

type NavKey = (typeof NAV_GROUPS)[number]["items"][number]["key"];

const ALL_NAV_KEYS: NavKey[] = NAV_GROUPS.flatMap((g) =>
	g.items.map((i) => i.key as NavKey),
);

export function CourseBuilderLayout({
	course,
	courseId,
}: CourseBuilderLayoutProps) {
	const { tab } = routeApi.useSearch();
	const navigate = routeApi.useNavigate();
	const activeNav: NavKey = (tab as NavKey) ?? DEFAULT_COURSE_BUILDER_TAB;

	const updateMutation = useUpdateCourse();
	const canUpdate = useHasPermission("courses", "update");

	const setActiveNav = (key: NavKey) => {
		navigate({ search: (prev) => ({ ...prev, tab: key }), replace: true });
	};

	const checks = [
		{ label: "Title", done: course.title.length > 0 },
		{ label: "Description", done: !!course.description },
		{
			label: "Category",
			done: course.categoryId != null || course.category != null,
		},
		{ label: "Thumbnail", done: !!course.thumbnail },
		{ label: "Pricing", done: course.isFree || course.price > 0 },
	];

	function renderContent(key: NavKey) {
		switch (key) {
			case "basics":
				return <BasicInfoTab course={course} />;
			case "details":
				return <DetailsTab course={course} />;
			case "whatYouWillLearn":
				return <WhatYouWillLearnTab course={course} />;
			case "requirements":
				return <RequirementsTab course={course} />;
			case "media":
				return <MediaTab course={course} />;
			case "pricing":
				return <PricingTab course={course} />;
			case "curriculum":
				return (
					<CourseSectionTab
						courseId={courseId}
						courseIsFree={course.isFree}
						courseIsPublished={course.isPublished}
					/>
				);
			case "liveClasses":
				return <ModulesPage courseId={courseId} />;
			case "priceSplits":
				return <PriceSplitsPage courseId={courseId} />;
			case "moduleMatrix":
				return <ModuleMatrix courseId={courseId} />;
			default:
				return null;
		}
	}

	return (
		<SharedCourseBuilderLayout
			title={course.title}
			isPublished={course.isPublished}
			navGroups={NAV_GROUPS}
			activeNav={activeNav}
			onNavChange={setActiveNav}
			allNavKeys={ALL_NAV_KEYS}
			checks={checks}
			renderContent={renderContent}
			variant="card"
			headerActions={
				canUpdate && (
					<PublishToggleButton
						isPublished={course.isPublished}
						isPending={updateMutation.isPending}
						disabled={updateMutation.isPending}
						onClick={() =>
							updateMutation.mutate({
								id: courseId,
								data: { isPublished: !course.isPublished },
							})
						}
						className="w-full shrink-0 sm:w-auto"
					/>
				)
			}
		/>
	);
}
