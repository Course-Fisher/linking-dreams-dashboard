import {
	type QueryKey,
	type UseQueryOptions,
	useQuery,
} from "@tanstack/react-query";
import {
	BarChart3Icon,
	BookOpenIcon,
	CalendarClockIcon,
	ClockIcon,
	LayersIcon,
	MonitorIcon,
	PlayIcon,
	StarIcon,
	TagIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ImagePlaceholderArt } from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { RichTextContent } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import {
	CourseCurriculum,
	type LessonsOptionsGetter,
} from "#/features/shared/courses/components/course-curriculum";
import {
	CourseNotFoundArt,
	CurriculumEmptyArt,
	ReviewsEmptyArt,
} from "#/features/shared/courses/components/course-illustrations";
import { CourseReviews } from "#/features/shared/courses/components/course-reviews";
import {
	COURSE_TYPE_LABEL,
	formatCourseDuration,
} from "#/features/shared/courses/constants";
import type {
	ICourse,
	IReview,
	ISection,
} from "#/features/shared/courses/types";
import { formatDate } from "#/lib/date";
import { formatMoney, formatNumber } from "#/lib/format";
import { videoEmbedUrl } from "#/lib/video";
import type { IPaginatedResponse } from "#/types";

interface CoursePreviewProps<
	CourseKey extends QueryKey,
	SectionsKey extends QueryKey,
	ReviewsKey extends QueryKey,
> {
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
	lessonsOptions: LessonsOptionsGetter;
}

function Fact({
	icon,
	label,
	value,
}: {
	icon: ReactNode;
	label: string;
	value: ReactNode;
}) {
	return (
		<div className="flex min-w-0 items-center gap-2.5 rounded-lg border bg-muted/30 px-3 py-2">
			<span className="text-muted-foreground [&_svg]:size-4">{icon}</span>
			<div className="flex min-w-0 flex-col">
				<span className="text-[11px] text-muted-foreground uppercase tracking-wide">
					{label}
				</span>
				<span className="truncate text-sm font-medium capitalize">{value}</span>
			</div>
		</div>
	);
}

export function CoursePreview<
	CourseKey extends QueryKey,
	SectionsKey extends QueryKey,
	ReviewsKey extends QueryKey,
>({
	courseOptions,
	sectionsOptions,
	reviewsOptions,
	lessonsOptions,
}: CoursePreviewProps<CourseKey, SectionsKey, ReviewsKey>) {
	const courseQuery = useQuery(courseOptions);
	const sectionsQuery = useQuery(sectionsOptions);
	const reviewsQuery = useQuery(reviewsOptions);

	const course = courseQuery.data;
	const sections = sectionsQuery.data?.data ?? [];
	const reviews = reviewsQuery.data?.data ?? [];

	if (courseQuery.isLoading) {
		return <LoadingState art={<CurriculumEmptyArt />} text="Loading course…" />;
	}
	if (courseQuery.isError || !course) {
		return (
			<EmptyState
				className="min-h-64"
				art={<CourseNotFoundArt />}
				title="Couldn't load this course."
			/>
		);
	}

	const listPrice = Number(course.price ?? 0);
	const discounted = Number(course.discountedPrice ?? 0);
	const hasDiscount =
		!course.isFree && discounted > 0 && discounted < listPrice;
	const effectivePrice = hasDiscount ? discounted : listPrice;
	const duration = formatCourseDuration(
		course.durationValue,
		course.durationUnit,
	);
	const classHours =
		course.startHour && course.endHour
			? `${course.startHour.slice(0, 5)} - ${course.endHour.slice(0, 5)}`
			: null;
	const lessonsCount = sections.reduce(
		(sum, s) => sum + (s.lessonsCount ?? 0),
		0,
	);
	const avgRating =
		reviews.length > 0
			? (
					reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
				).toFixed(1)
			: null;
	const statusLabel = course.isPublished
		? "Published"
		: course.status === "pending"
			? "Pending review"
			: course.status === "reviewed"
				? "Reviewed"
				: "Draft";

	const previewVideo = course.promotionalVideo || course.videoUrl;
	const embedUrl = videoEmbedUrl(previewVideo);

	const thumbnail = (
		<div className="group relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
			{course.thumbnail ? (
				<img
					src={course.thumbnail}
					alt={course.title}
					className="size-full object-cover"
				/>
			) : (
				<ImagePlaceholderArt />
			)}
			{previewVideo && (
				<div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/30">
					<span className="flex size-12 items-center justify-center rounded-full bg-background shadow-md">
						<PlayIcon className="size-5 fill-foreground" />
					</span>
				</div>
			)}
		</div>
	);

	return (
		<div className="flex flex-col gap-6">
			<div className="grid grid-cols-1 gap-6 md:grid-cols-5">
				<div className="md:col-span-2">
					{previewVideo ? (
						<Dialog>
							<DialogTrigger asChild>
								<button
									type="button"
									className="block w-full cursor-pointer"
									aria-label="Play promotional video"
								>
									{thumbnail}
								</button>
							</DialogTrigger>
							<DialogContent className="sm:max-w-2xl">
								<DialogHeader>
									<DialogTitle>{course.title}</DialogTitle>
								</DialogHeader>
								{embedUrl ? (
									<iframe
										src={embedUrl}
										title={course.title}
										allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
										allowFullScreen
										className="aspect-video w-full rounded-md border-0 bg-black"
									/>
								) : (
									<video
										src={previewVideo}
										controls
										autoPlay
										className="aspect-video w-full rounded-md bg-black"
									>
										<track kind="captions" />
									</video>
								)}
							</DialogContent>
						</Dialog>
					) : (
						thumbnail
					)}
				</div>

				<div className="flex min-w-0 flex-col gap-3 md:col-span-3">
					<div className="flex flex-wrap items-center gap-1.5">
						<Badge variant={course.isPublished ? "default" : "secondary"}>
							{statusLabel}
						</Badge>
						{course.category?.title && (
							<Badge variant="outline">{course.category.title}</Badge>
						)}
						{course.level && (
							<Badge variant="outline" className="capitalize">
								{course.level}
							</Badge>
						)}
						{course.isFeatured && <Badge variant="secondary">Featured</Badge>}
					</div>

					<div className="flex flex-col gap-1">
						<h2 className="text-2xl font-bold leading-tight tracking-tight">
							{course.title}
						</h2>
						{course.subtitle && (
							<p className="text-sm text-muted-foreground">{course.subtitle}</p>
						)}
					</div>

					<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
						{course.teacher?.name && (
							<span className="flex items-center gap-2">
								<span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
									{course.teacher.name.charAt(0).toUpperCase()}
								</span>
								<span className="font-medium text-foreground">
									{course.teacher.name}
								</span>
							</span>
						)}
						{avgRating && (
							<span className="flex items-center gap-1">
								<StarIcon className="size-4 fill-amber-400 text-amber-400" />
								<span className="font-medium text-foreground">{avgRating}</span>
								<span>({reviews.length})</span>
							</span>
						)}
						<span>
							Updated {formatDate(course.updatedAt ?? course.createdAt)}
						</span>
					</div>

					<div className="flex items-baseline gap-2">
						{course.isFree ? (
							<span className="text-3xl font-bold">Free</span>
						) : (
							<>
								<span className="text-3xl font-bold">
									{formatNumber(effectivePrice)}
								</span>
								<span className="text-sm text-muted-foreground">NPR</span>
								{hasDiscount && (
									<span className="text-sm text-muted-foreground line-through">
										{formatMoney(course.price)}
									</span>
								)}
							</>
						)}
					</div>

					<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
						<Fact
							icon={<BookOpenIcon />}
							label="Lessons"
							value={lessonsCount}
						/>
						{course.level && (
							<Fact
								icon={<BarChart3Icon />}
								label="Level"
								value={course.level}
							/>
						)}
						{duration && (
							<Fact icon={<ClockIcon />} label="Duration" value={duration} />
						)}
						{course.type && (
							<Fact
								icon={<MonitorIcon />}
								label="Format"
								value={COURSE_TYPE_LABEL[course.type] ?? course.type}
							/>
						)}
						{classHours && (
							<Fact
								icon={<CalendarClockIcon />}
								label="Class hours"
								value={classHours}
							/>
						)}
						{course.category?.title && (
							<Fact
								icon={<TagIcon />}
								label="Category"
								value={course.category.title}
							/>
						)}
					</div>
				</div>
			</div>

			<Tabs defaultValue="overview">
				<TabsList>
					<TabsTrigger value="overview">Overview</TabsTrigger>
					<TabsTrigger value="curriculum">
						<LayersIcon />
						Curriculum
					</TabsTrigger>
					<TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
				</TabsList>

				<TabsContent value="overview" className="flex flex-col gap-5 pt-4">
					<section className="flex flex-col gap-2">
						<h3 className="text-sm font-semibold">About this course</h3>
						{course.description ? (
							<RichTextContent html={course.description} />
						) : (
							<p className="text-sm text-muted-foreground">
								No description yet.
							</p>
						)}
					</section>
					{course.whatYouWillLearn && (
						<section className="flex flex-col gap-2 rounded-lg border p-4">
							<h3 className="text-sm font-semibold">What you'll learn</h3>
							<RichTextContent html={course.whatYouWillLearn} />
						</section>
					)}
					{course.requirements && (
						<section className="flex flex-col gap-2">
							<h3 className="text-sm font-semibold">Requirements</h3>
							<RichTextContent html={course.requirements} />
						</section>
					)}
				</TabsContent>

				<TabsContent value="curriculum" className="pt-4">
					{sectionsQuery.isLoading ? (
						<LoadingState
							art={<CurriculumEmptyArt />}
							text="Loading curriculum…"
						/>
					) : sectionsQuery.isError ? (
						<ErrorState
							text="We couldn't load the curriculum."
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
				</TabsContent>

				<TabsContent value="reviews" className="pt-4">
					{reviewsQuery.isLoading ? (
						<LoadingState art={<ReviewsEmptyArt />} text="Loading reviews…" />
					) : reviewsQuery.isError ? (
						<ErrorState
							text="We couldn't load the reviews."
							reset={() => reviewsQuery.refetch()}
						/>
					) : reviews.length === 0 ? (
						<EmptyState art={<ReviewsEmptyArt />} title="No reviews yet" />
					) : (
						<CourseReviews reviews={reviews} />
					)}
				</TabsContent>
			</Tabs>
		</div>
	);
}
