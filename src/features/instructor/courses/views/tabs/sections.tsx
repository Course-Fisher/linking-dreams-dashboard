"use client";

import { useQuery } from "@tanstack/react-query";
import { LayersIcon, PlayIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { TabCard } from "#/components/shared/tab-card";
import { Button } from "#/components/ui/button";
import { CardContent } from "#/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { SectionForm } from "#/features/instructor/courses/components/section-form";
import { SectionList } from "#/features/instructor/courses/components/section-list";
import { useCreateSection } from "#/features/instructor/courses/mutations";
import { getSectionsOptions } from "#/features/instructor/courses/queries";
import { CurriculumEmptyArt } from "#/features/shared/courses/components/course-illustrations";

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

	const meta = sections.length > 0 && (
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
	);

	return (
		<TabCard
			icon={<LayersIcon className="size-5" />}
			title="Curriculum"
			description="Structure your course into sections and lectures. Drag to reorder."
			action={addSectionDialog}
			meta={meta}
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={sections.length === 0}
					emptyArt={<CurriculumEmptyArt />}
					emptyTitle="Build your curriculum"
					emptyDescription="Start by adding a section — think of it as a chapter. You'll add lectures inside it next."
					emptyAction={addSectionDialog}
				>
					<SectionList sections={sections} courseId={courseId} />
				</AsyncListContent>
			</CardContent>
		</TabCard>
	);
}
