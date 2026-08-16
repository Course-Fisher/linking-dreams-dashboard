"use client";

import { getRouteApi } from "@tanstack/react-router";
import {
	AwardIcon,
	BookOpenIcon,
	ClockIcon,
	FileTextIcon,
	GridIcon,
	ImageIcon,
	LightbulbIcon,
	ListTodoIcon,
	MessageCircleIcon,
	MessagesSquareIcon,
	PercentIcon,
	SlidersHorizontalIcon,
	SplitIcon,
	TagIcon,
	VideoIcon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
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
	RevenueSplitTab,
	WhatYouWillLearnTab,
} from "#/features/admin/courses/components/course-form/tab-forms";
import { TimingsTab } from "#/features/admin/courses/components/course-form/tabs/timings";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import { CoursePreviewButton } from "#/features/admin/courses/views/details";
import { CourseReviewTab } from "#/features/admin/courses/views/tabs/review";
import { CourseSectionTab } from "#/features/admin/courses/views/tabs/sections";
import { CertificateDesignView } from "#/features/shared/certificates/views";
import { CourseChatTab } from "#/features/shared/course-chat";
import { RejectCourseDialog } from "#/features/shared/course-review/components/reject-course-dialog";
import {
	usePublishCourse,
	useRejectCourse,
} from "#/features/shared/course-review/mutations";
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
			{ key: "timings", label: "Timings", icon: ClockIcon },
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
			{ key: "priceSplits", label: "Price Settlements", icon: SplitIcon },
		],
	},
	{
		label: "Community",
		items: [{ key: "chat", label: "Group chat", icon: MessageCircleIcon }],
	},
	{
		label: "Insights",
		items: [
			{ key: "insights", label: "Insights", icon: GridIcon },
			{ key: "certificateDesign", label: "Certificate", icon: AwardIcon },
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
	const publishCourse = usePublishCourse(courseId);
	const rejectCourse = useRejectCourse(courseId);
	const canUpdate = useHasPermission("courses", "update");
	const [publishAction, setPublishAction] = useState<
		"publish" | "unpublish" | null
	>(null);
	const [rejectOpen, setRejectOpen] = useState(false);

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
			case "revenueSplit":
				return <RevenueSplitTab course={course} />;
			case "review":
				return <CourseReviewTab course={course} courseId={courseId} />;
			case "timings":
				return <TimingsTab course={course} />;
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
			case "chat":
				return <CourseChatTab courseId={courseId} />;
			case "priceSplits":
				return <PriceSplitsPage courseId={courseId} />;
			case "insights":
				return <ModuleMatrix courseId={courseId} />;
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
			status={course.status}
			navGroups={NAV_GROUPS}
			activeNav={activeNav}
			onNavChange={setActiveNav}
			allNavKeys={ALL_NAV_KEYS}
			checks={checks}
			renderContent={renderContent}
			variant="card"
			headerActions={
				<>
					<CoursePreviewButton courseId={courseId} />
					{canUpdate &&
						(course.isPublished ? (
							<PublishToggleButton
								isPublished
								isPending={updateMutation.isPending}
								disabled={updateMutation.isPending}
								onClick={() => setPublishAction("unpublish")}
								className="w-full shrink-0 sm:w-auto"
							/>
						) : course.status === "pending" ? (
							<div className="flex w-full items-center gap-2 sm:w-auto">
								<Button
									variant="destructive"
									onClick={() => setRejectOpen(true)}
									className="w-full sm:w-auto"
								>
									Reject
								</Button>
								<Button
									variant="default"
									onClick={() => setActiveNav("review")}
									className="w-full sm:w-auto"
								>
									Publish
								</Button>
							</div>
						) : course.status === "rejected" ? (
							<Badge
								variant="destructive"
								className="w-full justify-center py-2 sm:w-auto"
							>
								Awaiting resubmission
							</Badge>
						) : (
							<Button
								onClick={() => setPublishAction("publish")}
								disabled={
									publishCourse.isPending || course.splitPercentage === null
								}
								title={
									course.splitPercentage === null
										? "Agree on a revenue split before publishing"
										: undefined
								}
								className="w-full shrink-0 sm:w-auto"
							>
								{publishCourse.isPending && (
									<Spinner data-icon="inline-start" />
								)}
								Publish
							</Button>
						))}
				</>
			}
			overlay={
				<>
					<DeleteDialog
						title={
							publishAction === "publish"
								? "Publish this course?"
								: "Unpublish this course?"
						}
						description={
							publishAction === "publish"
								? "Publishing this course will make it visible to learners and allow new enrollments."
								: "Unpublishing this course will hide it from learners and stop new enrollments until you publish it again."
						}
						confirmLabel={publishAction === "publish" ? "Publish" : "Unpublish"}
						confirmVariant={
							publishAction === "publish" ? "default" : "destructive"
						}
						isOpen={publishAction !== null}
						onOpenChange={(open) => {
							if (!open) {
								setPublishAction(null);
							}
						}}
						isPending={updateMutation.isPending || publishCourse.isPending}
						onConfirm={() => {
							if (publishAction === "publish") {
								publishCourse.mutate(undefined, {
									onSuccess: () => setPublishAction(null),
								});
							} else {
								updateMutation.mutate(
									{ id: courseId, data: { isPublished: false } },
									{ onSuccess: () => setPublishAction(null) },
								);
							}
						}}
					/>
					<RejectCourseDialog
						isOpen={rejectOpen}
						onOpenChange={setRejectOpen}
						isPending={rejectCourse.isPending}
						onConfirm={(message) =>
							rejectCourse.mutate(
								{ message },
								{ onSuccess: () => setRejectOpen(false) },
							)
						}
					/>
				</>
			}
		/>
	);
}
