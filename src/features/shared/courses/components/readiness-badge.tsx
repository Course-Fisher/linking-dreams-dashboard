import { Link } from "@tanstack/react-router";
import { CircleCheckIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import {
	courseReadiness,
	type ReadinessInput,
} from "#/features/shared/courses/readiness";

export function CourseReadinessBadge({
	course,
	className,
	linkToNextStep = true,
}: {
	course: ReadinessInput & { id: string; isPublished: boolean };
	className?: string;
	linkToNextStep?: boolean;
}) {
	if (course.isPublished) return null;

	const { completed, total, isComplete, nextKey, missing } =
		courseReadiness(course);

	if (isComplete) {
		return (
			<Badge variant="success" className={className}>
				<CircleCheckIcon className="size-3" />
				Ready to publish
			</Badge>
		);
	}

	const badge = (
		<Badge variant="warning" className={linkToNextStep ? undefined : className}>
			Setup {completed}/{total}
		</Badge>
	);

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				{linkToNextStep ? (
					<Link
						to="/instructor/courses/$courseId/edit"
						params={{ courseId: course.id }}
						search={{ tab: nextKey }}
						className={className}
						onClick={(event) => event.stopPropagation()}
					>
						{badge}
					</Link>
				) : (
					badge
				)}
			</TooltipTrigger>
			<TooltipContent>Still needed: {missing.join(", ")}</TooltipContent>
		</Tooltip>
	);
}
