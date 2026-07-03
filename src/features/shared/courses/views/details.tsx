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
	PlayIcon,
	SquarePenIcon,
	StarIcon,
	UsersIcon,
} from "lucide-react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { EmptyState } from "#/components/shared/empty-state";
import {
	FeatureErrorArt,
	FeatureLoadingArt,
	featureGlyphs,
} from "#/components/shared/empty-state-art";
import { TabCard } from "#/components/shared/tab-card";
import { RichTextContent } from "#/components/tiptap/content";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { CardContent } from "#/components/ui/card";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import {
	CourseNotFoundArt,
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
				className="min-h-96"
				art={
					<FeatureLoadingArt
						glyph={featureGlyphs.course}
						label="Loading course"
					/>
				}
				title="Loading course…"
				description="Just a moment."
			/>
		);
	}

	if (courseQuery.isError) {
		return (
			<EmptyState
				className="min-h-96"
				art={
					<FeatureErrorArt glyph={featureGlyphs.course} label="Course error" />
				}
				title="Something went wrong"
				description="We couldn't load this course. Please try again."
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
				description="This course may have been removed, or you don't have access to it."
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
	const price = course.isFree ? "Free" : `$${course.price.toLocaleString()}`;

	return (
		<div className="flex flex-col gap-4">
			{/* header */}
			<div className="flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center">
				<img
					src={course.thumbnail || "/logo192.png"}
					alt={course.title}
					className="aspect-video w-full shrink-0 rounded-md border object-cover sm:w-44"
				/>
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<div className="flex flex-wrap items-center gap-1.5">
						<Badge variant={course.isPublished ? "default" : "outline"}>
							{course.isPublished ? "Published" : "Draft"}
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
					<h1 className="truncate text-lg font-semibold">{course.title}</h1>
					<p className="truncate text-sm text-muted-foreground">
						{course.category?.title && `${course.category.title} · `}
						{price} · Updated {new Date(course.updatedAt).toLocaleDateString()}
					</p>
				</div>
				<Button asChild className="w-full shrink-0 sm:w-auto">
					<Link to={editRoute} params={{ courseId }}>
						<SquarePenIcon />
						Edit course
					</Link>
				</Button>
			</div>

			{/* stats */}
			<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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

			{/* about */}
			<TabCard
				icon={<FileTextIcon className="size-5" />}
				title="About this course"
				description="What learners see on the course page."
			>
				<CardContent className="pt-5">
					{course.description ? (
						<RichTextContent html={course.description} />
					) : (
						<EmptyState
							className="py-10"
							art={<DescriptionEmptyArt />}
							title="No description yet"
							description="Add one from the course editor to tell learners what this course covers."
						/>
					)}
				</CardContent>
			</TabCard>

			<div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
				{/* curriculum */}
				<TabCard
					icon={<LayersIcon className="size-5" />}
					title="Curriculum"
					description="Sections and lectures in this course."
				>
					<CardContent className="pt-5">
						<AsyncListContent
							isLoading={sectionsQuery.isLoading}
							isError={sectionsQuery.isError}
							onRetry={() => sectionsQuery.refetch()}
							isEmpty={sections.length === 0}
							emptyArt={<CurriculumEmptyArt />}
							emptyTitle="No curriculum yet"
							emptyDescription="Sections added in the course editor will show up here."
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
						</AsyncListContent>
					</CardContent>
				</TabCard>

				{/* reviews */}
				<TabCard
					icon={<StarIcon className="size-5" />}
					title="Recent reviews"
					description="Latest student feedback."
				>
					<CardContent className="pt-5">
						<AsyncListContent
							isLoading={reviewsQuery.isLoading}
							isError={reviewsQuery.isError}
							onRetry={() => reviewsQuery.refetch()}
							isEmpty={reviews.length === 0}
							emptyArt={<ReviewsEmptyArt />}
							emptyTitle="No reviews yet"
							emptyDescription="Reviews left by students will show up here."
						>
							<ItemGroup>
								{reviews.slice(0, 6).map((review) => (
									<Item key={review.id}>
										<ItemContent>
											<div className="flex items-center gap-2">
												<ItemTitle>
													{review.student?.name ?? "Student"}
												</ItemTitle>
												<StarRating rating={review.rating} />
											</div>
											<ItemDescription>{review.comment}</ItemDescription>
										</ItemContent>
									</Item>
								))}
							</ItemGroup>
						</AsyncListContent>
					</CardContent>
				</TabCard>
			</div>
		</div>
	);
}
