import { StarIcon } from "lucide-react";
import { cn } from "#/lib/utils";

export function StarRating({
	rating,
	className,
}: {
	rating: number;
	className?: string;
}) {
	return (
		<div
			className={cn("flex gap-0.5", className)}
			role="img"
			aria-label={`${rating} out of 5 stars`}
		>
			{[1, 2, 3, 4, 5].map((star) => (
				<StarIcon
					key={star}
					className={cn(
						"size-3.5",
						star <= Math.round(rating)
							? "fill-primary text-primary"
							: "text-muted-foreground/30",
					)}
				/>
			))}
		</div>
	);
}
