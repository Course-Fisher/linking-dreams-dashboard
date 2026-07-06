import { Link } from "@tanstack/react-router";
import { SquarePenIcon, StarIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import type { ICourse } from "#/features/shared/courses/types";

type EditRoute =
	| "/instructor/courses/$courseId/edit"
	| "/admin/courses/$courseId/edit";

interface CourseHeroProps {
	course: ICourse;
	courseId: string;
	editRoute: EditRoute;
	avgRating: string;
	reviewsCount: number;
}

export function CourseHero({
	course,
	courseId,
	editRoute,
	avgRating,
	reviewsCount,
}: CourseHeroProps) {
	const statusLabel = course.isPublished
		? "Published"
		: course.status === "pending"
			? "Pending review"
			: course.status === "reviewed"
				? "Reviewed"
				: "Draft";

	return (
		<div className="relative overflow-hidden rounded-xl border bg-[#1c1d1f] text-white">
			<div
				className="pointer-events-none absolute inset-0 opacity-60"
				style={{
					background:
						"radial-gradient(60% 100% at 100% 0%, rgba(124,58,237,0.25), transparent)",
				}}
			/>
			<div className="relative flex flex-col gap-4 p-6 sm:p-8 lg:max-w-3xl">
				<div className="flex flex-wrap items-center gap-1.5">
					<Badge variant={course.isPublished ? "default" : "secondary"}>
						{statusLabel}
					</Badge>
					{course.category?.title && (
						<Badge variant="outline" className="border-white/25 text-white/80">
							{course.category.title}
						</Badge>
					)}
					{course.level && (
						<Badge
							variant="outline"
							className="border-white/25 text-white/80 capitalize"
						>
							{course.level}
						</Badge>
					)}
					{course.isFeatured && <Badge variant="secondary">Featured</Badge>}
				</div>

				<h1 className="text-2xl font-bold sm:text-3xl">{course.title}</h1>

				{course.description && (
					<p className="line-clamp-2 text-sm text-white/70">
						{course.description.replace(/<[^>]*>/g, " ").trim()}
					</p>
				)}

				{course.teacher?.name && (
					<div className="flex items-center gap-2 text-sm text-white/70">
						<div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-semibold text-white">
							{course.teacher.name.charAt(0).toUpperCase()}
						</div>
						Created by <span className="text-white">{course.teacher.name}</span>
					</div>
				)}

				<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
					{reviewsCount > 0 ? (
						<div className="flex items-center gap-1.5">
							<span className="font-semibold text-amber-400">{avgRating}</span>
							<StarRatingLight rating={Number(avgRating)} />
							<span className="text-white/60">
								({reviewsCount} {reviewsCount === 1 ? "rating" : "ratings"})
							</span>
						</div>
					) : (
						<span className="text-white/60">No ratings yet</span>
					)}
					<span className="text-white/60">
						Updated{" "}
						{new Date(
							course.updatedAt ?? course.createdAt,
						).toLocaleDateString()}
					</span>
				</div>

				<Button asChild size="sm" variant="secondary" className="w-fit">
					<Link to={editRoute} params={{ courseId }}>
						<SquarePenIcon />
						Edit course
					</Link>
				</Button>
			</div>
		</div>
	);
}

function StarRatingLight({ rating }: { rating: number }) {
	return (
		<div
			className="flex gap-0.5"
			role="img"
			aria-label={`${rating} out of 5 stars`}
		>
			{[1, 2, 3, 4, 5].map((star) => (
				<StarIcon
					key={star}
					className={
						star <= Math.round(rating)
							? "size-3.5 fill-amber-400 text-amber-400"
							: "size-3.5 text-white/30"
					}
				/>
			))}
		</div>
	);
}
