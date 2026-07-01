"use client";

import { useQuery } from "@tanstack/react-query";
import { LayersIcon, PlayIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { CurriculumEmptyArt } from "#/components/shared/course-illustrations";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { Skeleton } from "#/components/ui/skeleton";
import { SectionForm } from "#/features/instructor/courses/components/section-form";
import { SectionList } from "#/features/instructor/courses/components/section-list";
import { useCreateSection } from "#/features/instructor/courses/mutations";
import { getSectionsOptions } from "#/features/instructor/courses/queries";

export function CourseSectionTab({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getSectionsOptions(courseId));
	const createMutation = useCreateSection(courseId, () => setIsOpen(false));

	const sections = data?.data ?? [];
	const lessonCount = sections.reduce(
		(sum, s) => sum + (s.lessonsCount ?? 0),
		0,
	);

	const addSectionDialog = (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<Button className="gap-1.5">
					<PlusIcon className="size-4" />
					Add section
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Create Section</DialogTitle>
					<DialogDescription>
						Group related lessons into a section of your course.
					</DialogDescription>
				</DialogHeader>
				<SectionForm
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
				/>
			</DialogContent>
		</Dialog>
	);

	return (
		<Card className="overflow-hidden">
			<CardHeader className="border-b bg-gradient-to-b from-muted/50 to-transparent">
				<div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
					<LayersIcon className="size-5" />
				</div>
				<CardTitle>Curriculum</CardTitle>
				<CardDescription>
					Structure your course into sections and lectures. Drag to reorder.
				</CardDescription>
				<CardAction>{addSectionDialog}</CardAction>

				{sections.length > 0 && (
					<div className="col-start-1 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
						<span className="inline-flex items-center gap-1.5">
							<LayersIcon className="size-3.5" />
							<span className="font-medium tabular-nums text-foreground">
								{sections.length}
							</span>
							{sections.length === 1 ? "section" : "sections"}
						</span>
						<span className="inline-flex items-center gap-1.5">
							<PlayIcon className="size-3.5" />
							<span className="font-medium tabular-nums text-foreground">
								{lessonCount}
							</span>
							{lessonCount === 1 ? "lesson" : "lessons"}
						</span>
					</div>
				)}
			</CardHeader>

			<CardContent className="pt-5">
				{isLoading ? (
					<div className="flex flex-col gap-2">
						{Array.from({ length: 3 }).map((_, i) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders
							<Skeleton key={i} className="h-14 w-full rounded-md" />
						))}
					</div>
				) : sections.length === 0 ? (
					<div className="flex flex-col items-center gap-4 py-10 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-500">
						<CurriculumEmptyArt />
						<div className="flex flex-col gap-1">
							<p className="text-base font-semibold">Build your curriculum</p>
							<p className="mx-auto max-w-sm text-sm text-muted-foreground">
								Start by adding a section — think of it as a chapter. You'll add
								lectures inside it next.
							</p>
						</div>
						{addSectionDialog}
					</div>
				) : (
					<SectionList sections={sections} courseId={courseId} />
				)}
			</CardContent>
		</Card>
	);
}
