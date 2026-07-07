import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { FileTextIcon, LockIcon, PlayCircleIcon } from "lucide-react";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "#/components/ui/accordion";
import { Badge } from "#/components/ui/badge";
import { Spinner } from "#/components/ui/spinner";
import type { ISection } from "#/features/shared/courses/types";
import type { ILesson } from "#/features/shared/lessons/types";
import type { IPaginatedResponse } from "#/types";

export type LessonsOptionsGetter = (sectionId: string) => UseQueryOptions<
	IPaginatedResponse<ILesson>,
	Error,
	IPaginatedResponse<ILesson>,
	// biome-ignore lint/suspicious/noExplicitAny: query key generic varies per role, only the resolved data type matters here
	any
>;

function formatDuration(seconds?: number) {
	if (!seconds) return null;
	const m = Math.floor(seconds / 60);
	const s = seconds % 60;
	return `${m}:${String(s).padStart(2, "0")}`;
}

function CurriculumLessons({
	sectionId,
	lessonsOptions,
}: {
	sectionId: string;
	lessonsOptions: LessonsOptionsGetter;
}) {
	const { data, isLoading, isError } = useQuery(lessonsOptions(sectionId));
	const lessons = data?.data ?? [];

	if (isLoading) {
		return (
			<div className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
				<Spinner className="size-4" />
				Loading lectures…
			</div>
		);
	}

	if (isError) {
		return (
			<p className="py-3 text-sm text-muted-foreground">
				Couldn't load lectures for this section.
			</p>
		);
	}

	if (lessons.length === 0) {
		return (
			<p className="py-3 text-sm text-muted-foreground">
				No lectures in this section yet.
			</p>
		);
	}

	return (
		<ul className="flex flex-col">
			{lessons.map((lesson) => (
				<li
					key={lesson.id}
					className="flex items-center justify-between gap-3 border-t py-2.5 first:border-t-0"
				>
					<div className="flex min-w-0 items-center gap-2.5">
						{lesson.type === "video" ? (
							<PlayCircleIcon className="size-4 shrink-0 text-muted-foreground" />
						) : (
							<FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
						)}
						<span className="truncate text-sm">{lesson.title}</span>
						{lesson.isFreePreview && (
							<Badge variant="outline" className="shrink-0 text-xs">
								Preview
							</Badge>
						)}
					</div>
					<div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
						{formatDuration(lesson.videoDuration)}
						{!lesson.isPublished && <LockIcon className="size-3.5" />}
					</div>
				</li>
			))}
		</ul>
	);
}

interface CourseCurriculumProps {
	sections: ISection[];
	lessonsOptions: LessonsOptionsGetter;
}

export function CourseCurriculum({
	sections,
	lessonsOptions,
}: CourseCurriculumProps) {
	return (
		<Accordion type="multiple" className="rounded-lg border px-4">
			{sections.map((section, index) => (
				<AccordionItem key={section.id} value={section.id}>
					<AccordionTrigger>
						<span className="flex flex-wrap items-center gap-2">
							<span className="text-muted-foreground tabular-nums">
								{index + 1}.
							</span>
							{section.title}
							<span className="text-xs font-normal text-muted-foreground">
								{section.lessonsCount ?? 0}{" "}
								{section.lessonsCount === 1 ? "lecture" : "lectures"}
							</span>
							{section.isFree && (
								<Badge variant="outline" className="text-xs font-normal">
									Free
								</Badge>
							)}
							{!section.isPublished && (
								<Badge variant="secondary" className="text-xs font-normal">
									Draft
								</Badge>
							)}
						</span>
					</AccordionTrigger>
					<AccordionContent>
						<CurriculumLessons
							sectionId={section.id}
							lessonsOptions={lessonsOptions}
						/>
					</AccordionContent>
				</AccordionItem>
			))}
		</Accordion>
	);
}
