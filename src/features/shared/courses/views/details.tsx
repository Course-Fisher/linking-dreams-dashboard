import {
	type QueryKey,
	type UseQueryOptions,
	useQuery,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
	FileTextIcon,
	LayersIcon,
	MessagesSquareIcon,
	StarIcon,
} from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { RichTextContent } from "#/components/tiptap/content";
import { Button } from "#/components/ui/button";
import { ReviewThread } from "#/features/shared/course-review/components/review-thread";
import type { ReviewRole } from "#/features/shared/course-review/services";
import {
	CourseCurriculum,
	type LessonsOptionsGetter,
} from "#/features/shared/courses/components/course-curriculum";
import { CourseHero } from "#/features/shared/courses/components/course-hero";
import {
	CourseNotFoundArt,
	CoursesEmptyArt,
	CurriculumEmptyArt,
	DescriptionEmptyArt,
	ReviewsEmptyArt,
} from "#/features/shared/courses/components/course-illustrations";
import { CourseReviews } from "#/features/shared/courses/components/course-reviews";
import { CourseSidebar } from "#/features/shared/courses/components/course-sidebar";
import type {
	ICourse,
	IReview,
	ISection,
} from "#/features/shared/courses/types";
import type { IPaginatedResponse } from "#/types";

type EditRoute =
	| "/instructor/courses/$courseId/edit"
	| "/admin/courses/$courseId/edit";
type ListRoute = "/instructor/courses" | "/admin/courses";

interface CourseDetailsViewProps<
	CourseKey extends QueryKey,
	SectionsKey extends QueryKey,
	ReviewsKey extends QueryKey,
> {
	courseId: string;
	/** Role-specific query options (e.g. `getCourseOptions(courseId)`). */
	courseOptions: UseQueryOptions<ICourse, Error, ICourse, CourseKey>;
	sectionsOptions: UseQueryOptions<
		IPaginatedResponse<ISection>,
		Error,
		IPaginatedResponse<ISection>,
		SectionsKey
	>;
	reviewsOptions: UseQueryOptions<
		IPaginatedResponse<IReview>,
		Error,
		IPaginatedResponse<IReview>,
		ReviewsKey
	>;
	/** Per-section lazy lecture fetch, e.g. `(sectionId) => getLessonsOptions(sectionId)`. */
	lessonsOptions: LessonsOptionsGetter;
	editRoute: EditRoute;
	listRoute: ListRoute;
	viewerRole: ReviewRole;
}

/**
 * Read-only course preview, shared by the admin and instructor routes.
 * Styled after Udemy's course landing page: a dark hero, curriculum
 * accordion, description, reviews, and a sticky purchase-style sidebar.
 * Fetches its own data from the role-specific query options passed in — role
 * wrappers only supply options and routes.
 */
export function CourseDetailsView<
	CourseKey extends QueryKey,
	SectionsKey extends QueryKey,
	ReviewsKey extends QueryKey,
>({
	courseId,
	courseOptions,
	sectionsOptions,
	reviewsOptions,
	lessonsOptions,
	editRoute,
	listRoute,
	viewerRole,
}: CourseDetailsViewProps<CourseKey, SectionsKey, ReviewsKey>) {
	const courseQuery = useQuery(courseOptions);
	const sectionsQuery = useQuery(sectionsOptions);
	const reviewsQuery = useQuery(reviewsOptions);

	const course = courseQuery.data;
	const sections = sectionsQuery.data?.data ?? [];
	const reviews = reviewsQuery.data?.data ?? [];

	if (courseQuery.isLoading) {
		return (
			<EmptyState
				className="min-h-96 motion-safe:animate-pulse [animation-duration:1.8s]"
				art={<CoursesEmptyArt />}
				title="Loading course…"
			/>
		);
	}

	if (courseQuery.isError) {
		return (
			<EmptyState
				className="min-h-96"
				art={<CourseNotFoundArt />}
				title="Something went wrong. Please try again."
				action={
					<Button variant="outline" onClick={() => courseQuery.refetch()}>
						Try again
					</Button>
				}
			/>
		);
	}

	if (!course) {
		return (
			<EmptyState
				className="min-h-96"
				art={<CourseNotFoundArt />}
				title="Course not found"
				action={
					<Button asChild>
						<Link to={listRoute}>Back to courses</Link>
					</Button>
				}
			/>
		);
	}

	const lecturesCount = sections.reduce(
		(sum, section) => sum + (section.lessonsCount ?? 0),
		0,
	);

	return (
		<div className="flex flex-col gap-6 py-4">
			<CourseHero
				course={course}
				courseId={courseId}
				editRoute={editRoute}
				avgRating={
					reviews.length > 0
						? (
								reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
							).toFixed(1)
						: "0.0"
				}
				reviewsCount={reviews.length}
			/>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
				<div className="flex min-w-0 flex-col gap-6">
					<ListCard
						fill={false}
						icon={<LayersIcon className="size-5" />}
						title="Course content"
						description={`${sections.length} sections · ${lecturesCount} lectures`}
						isLoading={sectionsQuery.isLoading}
						isError={sectionsQuery.isError}
						isEmpty={sections.length === 0}
						loading={
							<LoadingState
								art={<CurriculumEmptyArt />}
								text="Loading curriculum…"
							/>
						}
						error={
							<ErrorState
								text="We couldn't load the curriculum. Please try again."
								reset={() => sectionsQuery.refetch()}
							/>
						}
						empty={
							<EmptyState
								art={<CurriculumEmptyArt />}
								title="No curriculum yet"
							/>
						}
					>
						<CourseCurriculum
							sections={sections}
							lessonsOptions={lessonsOptions}
						/>
					</ListCard>

					<ListCard
						fill={false}
						icon={<FileTextIcon className="size-5" />}
						title="About this course"
						description="What learners see on the course page."
					>
						{course.description ? (
							<RichTextContent html={course.description} />
						) : (
							<EmptyState
								art={<DescriptionEmptyArt />}
								title="No description yet"
							/>
						)}
					</ListCard>

					<ListCard
						fill={false}
						icon={<StarIcon className="size-5" />}
						title="Student feedback"
						description="Ratings and reviews from enrolled students."
						isLoading={reviewsQuery.isLoading}
						isError={reviewsQuery.isError}
						isEmpty={reviews.length === 0}
						loading={
							<LoadingState art={<ReviewsEmptyArt />} text="Loading reviews…" />
						}
						error={
							<ErrorState
								text="We couldn't load reviews. Please try again."
								reset={() => reviewsQuery.refetch()}
							/>
						}
						empty={
							<EmptyState art={<ReviewsEmptyArt />} title="No reviews yet" />
						}
					>
						<CourseReviews reviews={reviews} />
					</ListCard>

					<ListCard
						fill={false}
						icon={<MessagesSquareIcon className="size-5" />}
						title="Review"
						description="Feedback and revenue-split negotiation for this course."
					>
						<ReviewThread
							role={viewerRole}
							courseId={courseId}
							status={course.status}
							splitPercentage={course.splitPercentage}
							isPublished={course.isPublished}
						/>
					</ListCard>
				</div>

				<CourseSidebar
					course={course}
					courseId={courseId}
					editRoute={editRoute}
					sectionsCount={sections.length}
					lecturesCount={lecturesCount}
				/>
			</div>
		</div>
	);
}
