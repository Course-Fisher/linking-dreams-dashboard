import {
	type QueryKey,
	type UseQueryOptions,
	useQuery,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
	FileTextIcon,
	LayersIcon,
	type LucideIcon,
	MessagesSquareIcon,
	PlayIcon,
	SquarePenIcon,
	StarIcon,
	UsersIcon,
} from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { RichTextContent } from "#/components/tiptap/content";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { ReviewThread } from "#/features/shared/course-review/components/review-thread";
import type { ReviewRole } from "#/features/shared/course-review/services";
import {
	CourseNotFoundArt,
	CoursesEmptyArt,
	CurriculumEmptyArt,
	DescriptionEmptyArt,
	ReviewsEmptyArt,
} from "#/features/shared/courses/components/course-illustrations";
import type {
	ICourse,
	IReview,
	ISection,
} from "#/features/shared/courses/types";
import { cn } from "#/lib/utils";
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
	editRoute: EditRoute;
	listRoute: ListRoute;
	viewerRole: ReviewRole;
}

function StatTile({
	icon: Icon,
	label,
	value,
}: {
	icon: LucideIcon;
	label: string;
	value: string;
}) {
	return (
		<div className="flex items-center gap-3 rounded-lg border bg-card p-4">
			<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
				<Icon className="size-5" />
			</div>
			<div className="min-w-0">
				<p className="truncate text-lg font-semibold tabular-nums">{value}</p>
				<p className="truncate text-xs text-muted-foreground">{label}</p>
			</div>
		</div>
	);
}

function StarRating({ rating }: { rating: number }) {
	return (
		<div
			className="flex gap-0.5"
			role="img"
			aria-label={`${rating} out of 5 stars`}
		>
			{[1, 2, 3, 4, 5].map((star) => (
				<StarIcon
					key={star}
					className={cn(
						"size-3.5",
						star <= rating
							? "fill-primary text-primary"
							: "text-muted-foreground/30",
					)}
				/>
			))}
		</div>
	);
}

/**
 * Read-only course overview, shared by the admin and instructor routes.
 * Fetches its own data from the role-specific query options passed in, and
 * renders loading / error / not-found / data states itself — role wrappers
 * only supply options and routes.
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
	const avgRating =
		reviews.length > 0
			? (
					reviews.reduce((sum, review) => sum + review.rating, 0) /
					reviews.length
				).toFixed(1)
			: "—";
	const price = course.isFree
		? "Free"
		: `$${Number(course.price).toLocaleString()}`;
	const statusLabel = course.isPublished
		? "Published"
		: course.status === "pending"
			? "Pending review"
			: course.status === "reviewed"
				? "Reviewed"
				: "Draft";
	const metaLine = [
		course.category?.title,
		price,
		`Updated ${new Date(course.updatedAt).toLocaleDateString()}`,
	]
		.filter(Boolean)
		.join("  ·  ");

	return (
		<div className="flex flex-col gap-4">
			{/* hero cover */}
			<div className="relative overflow-hidden rounded-xl border bg-muted">
				<img
					src={course.thumbnail || "/logo192.png"}
					alt={course.title}
					className="h-52 w-full object-cover sm:h-72 lg:h-80"
				/>
				<div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />

				{/* top row: status/level badges + edit */}
				<div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
					<div className="flex flex-wrap items-center gap-1.5">
						<Badge variant={course.isPublished ? "default" : "secondary"}>
							{statusLabel}
						</Badge>
						{course.level && (
							<Badge variant="secondary" className="capitalize">
								{course.level}
							</Badge>
						)}
						{course.type && (
							<Badge variant="secondary" className="capitalize">
								{course.type}
							</Badge>
						)}
						{course.isFeatured && <Badge variant="secondary">Featured</Badge>}
					</div>
					<Button asChild size="sm" className="shrink-0">
						<Link to={editRoute} params={{ courseId }}>
							<SquarePenIcon />
							Edit course
						</Link>
					</Button>
				</div>

				{/* bottom: title + meta */}
				<div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 sm:p-6">
					<h1 className="text-xl font-semibold text-white drop-shadow-sm sm:text-2xl">
						{course.title}
					</h1>
					<p className="text-sm text-white/85 drop-shadow-sm">{metaLine}</p>
				</div>
			</div>

			{/* stats */}
			<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
				<StatTile
					icon={LayersIcon}
					label="Sections"
					value={String(sections.length)}
				/>
				<StatTile
					icon={PlayIcon}
					label="Lectures"
					value={String(lecturesCount)}
				/>
				<StatTile
					icon={UsersIcon}
					label="Reviews"
					value={String(reviews.length)}
				/>
				<StatTile icon={StarIcon} label="Average rating" value={avgRating} />
			</div>

			{/* tabbed content */}
			<Tabs defaultValue="overview">
				<TabsList
					variant="line"
					className="w-full justify-start overflow-x-auto"
				>
					<TabsTrigger value="overview">
						<FileTextIcon />
						Overview
					</TabsTrigger>
					<TabsTrigger value="curriculum">
						<LayersIcon />
						Curriculum
					</TabsTrigger>
					<TabsTrigger value="reviews">
						<StarIcon />
						Reviews
					</TabsTrigger>
					<TabsTrigger value="review">
						<MessagesSquareIcon />
						Review
					</TabsTrigger>
				</TabsList>

				{/* overview / about */}
				<TabsContent value="overview">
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
				</TabsContent>

				{/* curriculum */}
				<TabsContent value="curriculum">
					<ListCard
						fill={false}
						icon={<LayersIcon className="size-5" />}
						title="Curriculum"
						description="Sections and lectures in this course."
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
						<ItemGroup>
							{sections.map((section, index) => (
								<Item
									key={section.id}
									variant={section.isPublished ? "primary" : "muted"}
								>
									<ItemMedia variant="icon">
										<span className="text-sm font-medium tabular-nums">
											{index + 1}
										</span>
									</ItemMedia>
									<ItemContent>
										<ItemTitle>{section.title}</ItemTitle>
										<ItemDescription>
											{section.lessonsCount ?? 0}{" "}
											{section.lessonsCount === 1 ? "lecture" : "lectures"}
										</ItemDescription>
									</ItemContent>
									<ItemActions>
										{section.isFree && <Badge variant="outline">Free</Badge>}
										<Badge
											variant={section.isPublished ? "default" : "secondary"}
										>
											{section.isPublished ? "Published" : "Draft"}
										</Badge>
									</ItemActions>
								</Item>
							))}
						</ItemGroup>
					</ListCard>
				</TabsContent>

				{/* reviews */}
				<TabsContent value="reviews">
					<ListCard
						fill={false}
						icon={<StarIcon className="size-5" />}
						title="Recent reviews"
						description="Latest student feedback."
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
						<ItemGroup>
							{reviews.slice(0, 6).map((review) => (
								<Item key={review.id}>
									<ItemContent>
										<div className="flex items-center gap-2">
											<ItemTitle>{review.student?.name ?? "Student"}</ItemTitle>
											<StarRating rating={review.rating} />
										</div>
										<ItemDescription>{review.comment}</ItemDescription>
									</ItemContent>
								</Item>
							))}
						</ItemGroup>
					</ListCard>
				</TabsContent>

				{/* admin review thread */}
				<TabsContent value="review">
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
				</TabsContent>
			</Tabs>
		</div>
	);
}
