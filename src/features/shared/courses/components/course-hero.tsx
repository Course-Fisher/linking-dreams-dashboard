import { PlayIcon } from "lucide-react";
import { ImagePlaceholderArt } from "#/components/shared/empty-state-art";
import { RichTextContent } from "#/components/tiptap/content";
import { Badge } from "#/components/ui/badge";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import type { ICourse } from "#/features/shared/courses/types";
import { videoEmbedUrl } from "#/lib/video";
import { StarRating } from "./star-rating";

interface CourseHeroProps {
	course: ICourse;
	avgRating: string;
	reviewsCount: number;
}

export function CourseHero({
	course,
	avgRating,
	reviewsCount,
}: CourseHeroProps) {
	const previewVideo = course.promotionalVideo || course.videoUrl;
	const embedUrl = videoEmbedUrl(previewVideo);
	const statusLabel = course.isPublished
		? "Published"
		: course.status === "pending"
			? "Pending review"
			: course.status === "reviewed"
				? "Reviewed"
				: "Draft";

	const image = (
		<div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-lg bg-muted">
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
				<div className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors group-hover:bg-black/20">
					<div className="flex size-14 items-center justify-center rounded-full bg-background transition-transform group-hover:scale-105">
						<PlayIcon className="size-6 fill-black text-black" />
					</div>
				</div>
			)}
			{reviewsCount > 0 && (
				<div className="absolute right-4 bottom-4 flex items-center gap-2 rounded-md border bg-background px-3 py-2 text-xs font-medium">
					<span className="whitespace-nowrap">
						{reviewsCount} {reviewsCount === 1 ? "review" : "reviews"}
					</span>
					<StarRating rating={Number(avgRating)} />
				</div>
			)}
		</div>
	);

	return (
		<div className="flex flex-col">
			<div className="relative">
				{previewVideo ? (
					<Dialog>
						<DialogTrigger asChild>
							<button
								type="button"
								className="group block w-full cursor-pointer"
								aria-label="Play promotional video"
							>
								{image}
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
					image
				)}

				{course.teacher?.name && (
					<div className="absolute -bottom-5 left-4 flex items-center gap-2 rounded-full border bg-background py-1 pr-3 pl-1">
						<div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
							{course.teacher.name.charAt(0).toUpperCase()}
						</div>
						<span className="text-xs font-medium">{course.teacher.name}</span>
					</div>
				)}
			</div>

			<div className="mt-7 flex flex-col gap-3">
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

				<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
					{course.title}
				</h1>

				{course.subtitle && (
					<p className="text-base text-muted-foreground">{course.subtitle}</p>
				)}

				{course.description ? (
					<RichTextContent html={course.description} />
				) : (
					<p className="text-sm text-muted-foreground">No description yet.</p>
				)}
			</div>
		</div>
	);
}
