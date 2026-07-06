import { Link } from "@tanstack/react-router";
import {
	CircleCheckIcon,
	LayersIcon,
	PlayIcon,
	SquarePenIcon,
} from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardContent } from "#/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { Separator } from "#/components/ui/separator";
import type { ICourse } from "#/features/shared/courses/types";

type EditRoute =
	| "/instructor/courses/$courseId/edit"
	| "/admin/courses/$courseId/edit";

interface CourseSidebarProps {
	course: ICourse;
	courseId: string;
	editRoute: EditRoute;
	sectionsCount: number;
	lecturesCount: number;
}

export function CourseSidebar({
	course,
	courseId,
	editRoute,
	sectionsCount,
	lecturesCount,
}: CourseSidebarProps) {
	const hasDiscount =
		!course.isFree &&
		course.discountedPrice != null &&
		Number(course.discountedPrice) < Number(course.price);
	const previewVideo = course.promotionalVideo || course.videoUrl;

	const preview = (
		<div className="relative aspect-video w-full bg-muted">
			<img
				src={course.thumbnail || "/logo192.png"}
				alt={course.title}
				className="size-full object-cover"
			/>
			<div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30">
				<div className="flex size-12 items-center justify-center rounded-full bg-white/90 shadow-sm transition-transform group-hover:scale-105">
					<PlayIcon className="size-5 fill-black text-black" />
				</div>
			</div>
		</div>
	);

	return (
		<Card className="overflow-hidden py-0 lg:sticky lg:top-4">
			{previewVideo ? (
				<Dialog>
					<DialogTrigger asChild>
						<button
							type="button"
							className="group block w-full cursor-pointer"
							aria-label="Play promotional video"
						>
							{preview}
						</button>
					</DialogTrigger>
					<DialogContent className="sm:max-w-2xl">
						<DialogHeader>
							<DialogTitle>{course.title}</DialogTitle>
						</DialogHeader>
						<video
							src={previewVideo}
							controls
							autoPlay
							className="aspect-video w-full rounded-md bg-black"
						>
							<track kind="captions" />
						</video>
					</DialogContent>
				</Dialog>
			) : (
				preview
			)}

			<CardContent className="flex flex-col gap-4 pb-4">
				<div className="flex items-baseline gap-2">
					{course.isFree ? (
						<span className="text-2xl font-bold">Free</span>
					) : (
						<>
							<span className="text-2xl font-bold">
								$
								{Number(
									course.discountedPrice ?? course.price,
								).toLocaleString()}
							</span>
							{hasDiscount && (
								<span className="text-sm text-muted-foreground line-through">
									${Number(course.price).toLocaleString()}
								</span>
							)}
						</>
					)}
				</div>

				<Button asChild className="w-full">
					<Link to={editRoute} params={{ courseId }}>
						<SquarePenIcon />
						Edit course
					</Link>
				</Button>

				<Separator />

				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium">This course includes</p>
					<ul className="flex flex-col gap-2 text-sm text-muted-foreground">
						<li className="flex items-center gap-2">
							<LayersIcon className="size-4 shrink-0" />
							{sectionsCount} {sectionsCount === 1 ? "section" : "sections"}
						</li>
						<li className="flex items-center gap-2">
							<PlayIcon className="size-4 shrink-0" />
							{lecturesCount} {lecturesCount === 1 ? "lecture" : "lectures"}
						</li>
						{course.type && (
							<li className="flex items-center gap-2 capitalize">
								<CircleCheckIcon className="size-4 shrink-0" />
								{course.type} course
							</li>
						)}
					</ul>
				</div>

				{course.splitPercentage && (
					<>
						<Separator />
						<div className="flex items-center justify-between text-sm">
							<span className="text-muted-foreground">Revenue split</span>
							<Badge variant="secondary">{course.splitPercentage}%</Badge>
						</div>
					</>
				)}
			</CardContent>
		</Card>
	);
}
