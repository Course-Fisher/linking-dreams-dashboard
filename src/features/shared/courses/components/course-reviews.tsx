import { StarIcon } from "lucide-react";
import { StarRating } from "#/features/shared/courses/components/star-rating";
import type { IReview } from "#/features/shared/courses/types";
import { cn } from "#/lib/utils";

function RatingBar({
	star,
	count,
	total,
}: {
	star: number;
	count: number;
	total: number;
}) {
	const pct = total > 0 ? Math.round((count / total) * 100) : 0;
	return (
		<div className="flex items-center gap-2 text-xs">
			<span className="flex w-8 shrink-0 items-center gap-1 text-muted-foreground">
				{star} <StarIcon className="size-3 fill-current" />
			</span>
			<div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
				<div
					className="h-full rounded-full bg-amber-400"
					style={{ width: `${pct}%` }}
				/>
			</div>
			<span className="w-8 shrink-0 text-right text-muted-foreground">
				{count}
			</span>
		</div>
	);
}

export function CourseReviews({ reviews }: { reviews: IReview[] }) {
	const total = reviews.length;
	const avg =
		total > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0;
	const counts = [5, 4, 3, 2, 1].map(
		(star) => reviews.filter((r) => r.rating === star).length,
	);

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-6 sm:flex-row sm:items-center">
				<div className="flex shrink-0 flex-col items-center gap-1 sm:w-40">
					<span className="text-4xl font-bold">{avg.toFixed(1)}</span>
					<StarRating rating={avg} className="scale-125" />
					<span className="text-xs text-muted-foreground">
						{total} {total === 1 ? "rating" : "ratings"}
					</span>
				</div>
				<div className="flex flex-1 flex-col gap-1.5">
					{[5, 4, 3, 2, 1].map((star, i) => (
						<RatingBar key={star} star={star} count={counts[i]} total={total} />
					))}
				</div>
			</div>

			<ul className="flex flex-col divide-y">
				{reviews.slice(0, 6).map((review) => (
					<li key={review.id} className="flex flex-col gap-1.5 py-3.5">
						<div className="flex items-center gap-2">
							<div
								className={cn(
									"flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary",
								)}
							>
								{(review.student?.name ?? "S").charAt(0).toUpperCase()}
							</div>
							<div className="flex flex-col">
								<span className="text-sm font-medium">
									{review.student?.name ?? "Student"}
								</span>
								<StarRating rating={review.rating} />
							</div>
						</div>
						<p className="text-sm text-muted-foreground">{review.comment}</p>
					</li>
				))}
			</ul>
		</div>
	);
}
