"use client";

import { getRouteApi } from "@tanstack/react-router";
import {
	AwardIcon,
	BookOpenIcon,
	ChevronRightIcon,
	FileTextIcon,
	ImageIcon,
	LightbulbIcon,
	ListTodoIcon,
	MessageSquareTextIcon,
	MessagesSquareIcon,
	PercentIcon,
	SlidersHorizontalIcon,
	TagIcon,
	VideoIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { ModulesPage } from "#/features/instructor/course-modules/views";
import {
	DetailsTab,
	InfoTab,
	MediaTab,
	PricingTab,
	RequirementsTab,
	RevenueSplitTab,
	WhatYouWillLearnTab,
} from "#/features/instructor/courses/components/course-form/tab-forms";
import type { ICourse } from "#/features/instructor/courses/types";
import { CoursePreviewButton } from "#/features/instructor/courses/views/details";
import { CourseReviewTab } from "#/features/instructor/courses/views/tabs/review";
import { CourseSectionTab } from "#/features/instructor/courses/views/tabs/sections";
import { CertificateDesignView } from "#/features/shared/certificates/views";
import { useSubmitForReview } from "#/features/shared/course-review/mutations";
import {
	type CourseBuilderCheck,
	type CourseBuilderNavGroup,
	CourseBuilderLayout as SharedCourseBuilderLayout,
} from "#/features/shared/courses/components/course-builder-layout";
import { CourseForumTab } from "#/features/shared/forums";
import { DEFAULT_COURSE_BUILDER_TAB } from "./builder-tabs";

const routeApi = getRouteApi("/_protected/instructor/courses/$courseId/edit");

interface CourseBuilderLayoutProps {
	course: ICourse;
	courseId: string;
}

const NAV_GROUPS = [
	{
		label: "Course",
		items: [
			{ key: "info", label: "Basics", icon: FileTextIcon },
			{ key: "details", label: "Details", icon: SlidersHorizontalIcon },
			{ key: "whatYouWillLearn", label: "Outcomes", icon: LightbulbIcon },
			{ key: "requirements", label: "Requirements", icon: ListTodoIcon },
			{ key: "media", label: "Media", icon: ImageIcon },
			{ key: "pricing", label: "Pricing", icon: TagIcon },
			{ key: "revenueSplit", label: "Revenue Split", icon: PercentIcon },
			{ key: "review", label: "Review", icon: MessagesSquareIcon },
		],
	},
	{
		label: "Content",
		items: [
			{ key: "curriculum", label: "Curriculum", icon: BookOpenIcon },
			{ key: "liveClasses", label: "Live Classes", icon: VideoIcon },
			{
				key: "certificateDesign",
				label: "Certificate",
				icon: AwardIcon,
			},
		],
	},
	{
		label: "Community",
		items: [{ key: "forums", label: "Forums", icon: MessageSquareTextIcon }],
	},
] as const satisfies readonly CourseBuilderNavGroup<string>[];

type NavKey = (typeof NAV_GROUPS)[number]["items"][number]["key"];

const ALL_NAV_KEYS: NavKey[] = NAV_GROUPS.flatMap((g) =>
	g.items.map((i) => i.key as NavKey),
);

const SETUP_TRACK: NavKey[] = [
	"info",
	"details",
	"media",
	"pricing",
	"curriculum",
];

const NAV_LABELS = new Map<NavKey, string>(
	NAV_GROUPS.flatMap((g) => g.items.map((i) => [i.key as NavKey, i.label])),
);

export function CourseBuilderLayout({
	course,
	courseId,
}: CourseBuilderLayoutProps) {
	const { tab } = routeApi.useSearch();
	const navigate = routeApi.useNavigate();
	const activeNav: NavKey = (tab as NavKey) ?? DEFAULT_COURSE_BUILDER_TAB;

	const [unpublishOpen, setUnpublishOpen] = useState(false);
	const submitForReview = useSubmitForReview(courseId);

	const setActiveNav = (key: NavKey) => {
		navigate({ search: (prev) => ({ ...prev, tab: key }), replace: true });
	};

	const checks: CourseBuilderCheck<NavKey>[] = [
		{ label: "Title", navKey: "info", done: course.title.length > 0 },
		{ label: "Description", navKey: "info", done: !!course.description },
		{
			label: "Category",
			navKey: "details",
			done: course.categoryId != null || course.category != null,
		},
		{ label: "Thumbnail", navKey: "media", done: !!course.thumbnail },
		{
			label: "Pricing",
			navKey: "pricing",
			done: course.isFree || course.price > 0,
		},
		{
			label: "Curriculum",
			navKey: "curriculum",
			done: (course.sectionsCount ?? 0) > 0,
		},
	];

	const nextKey = SETUP_TRACK.find((key) => {
		const steps = checks.filter((c) => c.navKey === key);
		return steps.length > 0 && !steps.every((c) => c.done);
	});
	const nextStep = nextKey
		? { key: nextKey, label: NAV_LABELS.get(nextKey) ?? "" }
		: undefined;

	function renderContent(key: NavKey) {
		switch (key) {
			case "info":
				return <InfoTab course={course} />;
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
			case "revenueSplit":
				return <RevenueSplitTab course={course} />;
			case "review":
				return <CourseReviewTab course={course} courseId={courseId} />;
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
			case "forums":
				return <CourseForumTab courseId={courseId} />;
			case "certificateDesign":
				return <CertificateDesignView courseId={courseId} />;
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
			variant="plain"
			animated
			headerActions={
				<>
					<CoursePreviewButton courseId={courseId} />
					{nextStep && !course.isPublished && (
						<Button
							variant="outline"
							onClick={() => setActiveNav(nextStep.key)}
							className="hidden sm:inline-flex"
						>
							Next: {nextStep.label}
							<ChevronRightIcon className="size-4" />
						</Button>
					)}
					{course.status === "pending" ? (
						<Badge
							variant="secondary"
							className="w-full justify-center py-2 sm:w-auto"
						>
							Waiting for admin review
						</Badge>
					) : (
						<Button
							variant={course.isPublished ? "outline" : "default"}
							disabled={submitForReview.isPending}
							onClick={() =>
								course.isPublished
									? setUnpublishOpen(true)
									: submitForReview.mutate()
							}
							className="w-full sm:w-auto"
						>
							{submitForReview.isPending && (
								<Spinner data-icon="inline-start" />
							)}
							{course.isPublished
								? "Submit for review to unpublish"
								: "Submit for review"}
						</Button>
					)}
				</>
			}
			overlay={
				<DeleteDialog
					title="Unpublish this course?"
					description="Submitting a published course for review takes it off the catalogue until an admin approves it again. Students already enrolled lose access to it in the meantime."
					confirmLabel="Submit for review"
					confirmVariant="default"
					isOpen={unpublishOpen}
					onOpenChange={setUnpublishOpen}
					isPending={submitForReview.isPending}
					onConfirm={() =>
						submitForReview.mutate(undefined, {
							onSuccess: () => setUnpublishOpen(false),
						})
					}
				/>
			}
		/>
	);
}
