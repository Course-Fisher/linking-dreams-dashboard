import {
	type QueryKey,
	type UseQueryOptions,
	useQuery,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { RichTextContent } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import { Card, CardContent } from "#/components/ui/card";
import { Separator } from "#/components/ui/separator";
import {
	CourseCurriculum,
	type LessonsOptionsGetter,
} from "#/features/shared/courses/components/course-curriculum";
import { CourseHero } from "#/features/shared/courses/components/course-hero";
import {
	CourseNotFoundArt,
	CoursesEmptyArt,
	CurriculumEmptyArt,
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

type ListRoute = "/instructor/courses" | "/admin/courses";

interface CourseDetailsViewProps<
	CourseKey extends QueryKey,
	SectionsKey extends QueryKey,
	ReviewsKey extends QueryKey,
> {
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
	listRoute: ListRoute;
}

/**
 * Read-only course preview, shared by the admin and instructor routes —
 * mirrors the real student-facing course landing page: cover image, title
 * and description, a sticky price/details sidebar, curriculum, and reviews.
 * Editing and the review/revenue-split workflow live in the course builder,
 * not here. Fetches its own data from the role-specific query options passed
 * in — role wrappers only supply options and the courses list route.
 */
export function CourseDetailsView<
	CourseKey extends QueryKey,
	SectionsKey extends QueryKey,
	ReviewsKey extends QueryKey,
>({
	courseOptions,
	sectionsOptions,
	reviewsOptions,
	lessonsOptions,
	listRoute,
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

	const avgRating =
		reviews.length > 0
			? (
					reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
				).toFixed(1)
			: "0.0";

	return (
		<div className="grid min-w-0 grid-cols-1 gap-10 lg:grid-cols-3 lg:items-start">
			<div className="flex min-w-0 flex-col gap-10 lg:col-span-2">
				<CourseHero
					course={course}
					avgRating={avgRating}
					reviewsCount={reviews.length}
				/>

				{course.whatYouWillLearn && (
					<div className="flex flex-col gap-3 rounded-xl border p-5">
						<h2 className="text-lg font-semibold">What you'll learn</h2>
						<RichTextContent html={course.whatYouWillLearn} />
					</div>
				)}

				{course.requirements && (
					<div className="flex flex-col gap-3">
						<h2 className="text-lg font-semibold">Requirements</h2>
						<RichTextContent html={course.requirements} />
					</div>
				)}

				<div className="flex flex-col gap-2">
					<h2 className="text-lg font-semibold">Course content</h2>
					<p className="text-sm text-muted-foreground">
						{sections.length} {sections.length === 1 ? "section" : "sections"}
					</p>
					{sectionsQuery.isLoading ? (
						<LoadingState
							art={<CurriculumEmptyArt />}
							text="Loading curriculum…"
						/>
					) : sectionsQuery.isError ? (
						<ErrorState
							text="We couldn't load the curriculum. Please try again."
							reset={() => sectionsQuery.refetch()}
						/>
					) : sections.length === 0 ? (
						<EmptyState
							art={<CurriculumEmptyArt />}
							title="No curriculum yet"
						/>
					) : (
						<CourseCurriculum
							sections={sections}
							lessonsOptions={lessonsOptions}
						/>
					)}
				</div>

				{course.teacher && (
					<div className="flex flex-col gap-3">
						<h2 className="text-lg font-semibold">Instructor</h2>
						<Card>
							<CardContent className="flex items-center gap-4">
								<div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
									{course.teacher.name.charAt(0).toUpperCase()}
								</div>
								<div className="flex flex-col">
									<span className="font-semibold">{course.teacher.name}</span>
									<span className="text-sm text-muted-foreground">
										{course.teacher.email}
									</span>
								</div>
							</CardContent>
						</Card>
					</div>
				)}

				<Separator />

				<div className="flex flex-col gap-3">
					<h2 className="text-lg font-semibold">Reviews</h2>
					{reviewsQuery.isLoading ? (
						<LoadingState art={<ReviewsEmptyArt />} text="Loading reviews…" />
					) : reviewsQuery.isError ? (
						<ErrorState
							text="We couldn't load the reviews. Please try again."
							reset={() => reviewsQuery.refetch()}
						/>
					) : reviews.length === 0 ? (
						<EmptyState art={<ReviewsEmptyArt />} title="No reviews yet" />
					) : (
						<CourseReviews reviews={reviews} />
					)}
				</div>
			</div>

			<div className="lg:col-span-1">
				<CourseSidebar course={course} lecturesCount={lecturesCount} />
			</div>
		</div>
	);
}
