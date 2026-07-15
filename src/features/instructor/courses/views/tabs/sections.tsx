"use client";

import { useQuery } from "@tanstack/react-query";
import { LayersIcon, PlayIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { SectionDetail } from "#/features/instructor/courses/components/section-detail";
import { SectionForm } from "#/features/instructor/courses/components/section-form";
import { SectionList } from "#/features/instructor/courses/components/section-list";
import { useCreateSection } from "#/features/instructor/courses/mutations";
import { getSectionsOptions } from "#/features/instructor/courses/queries";
import type { ISection } from "#/features/instructor/courses/types";
import { CurriculumEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function CourseSectionTab({
	courseId,
	courseIsFree,
	courseIsPublished,
}: {
	courseId: string;
	courseIsFree?: boolean;
	courseIsPublished?: boolean;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const [selectedSection, setSelectedSection] = useState<ISection | null>(null);
	const { data, isLoading } = useQuery(getSectionsOptions(courseId));
	const createMutation = useCreateSection(courseId, () => setIsOpen(false));

	const sections = data?.data ?? [];

	if (selectedSection) {
		return (
			<SectionDetail
				section={selectedSection}
				courseId={courseId}
				onBack={() => setSelectedSection(null)}
			/>
		);
	}
	const lessonCount = sections.reduce(
		(sum, s) => sum + (s.lessonsCount ?? 0),
		0,
	);

	const addSectionDialog = (
		<FormDialog
			title="Create"
			description="Group related lessons into a section of your course."
			open={isOpen}
			onOpenChange={setIsOpen}
			trigger={
				<Button className="gap-1.5">
					<PlusIcon className="size-4" />
					Add section
				</Button>
			}
		>
			<SectionForm
				onSubmit={(values) => createMutation.mutate(values)}
				isPending={createMutation.isPending}
				onCancel={() => setIsOpen(false)}
				courseIsFree={courseIsFree}
				courseIsPublished={courseIsPublished}
			/>
		</FormDialog>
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
		<ListCard
			icon={<LayersIcon className="size-5" />}
			title="Curriculum"
			description="Structure your course into sections and lectures. Drag to reorder."
			action={addSectionDialog}
			meta={meta}
			isLoading={isLoading}
			isEmpty={sections.length === 0}
			loading={
				<LoadingState art={<CurriculumEmptyArt />} text="Loading curriculum…" />
			}
			empty={
				<EmptyState
					art={<CurriculumEmptyArt />}
					title="Build your curriculum"
				/>
			}
		>
			<SectionList
				sections={sections}
				courseId={courseId}
				courseIsFree={courseIsFree}
				courseIsPublished={courseIsPublished}
				onSelectSection={setSelectedSection}
			/>
		</ListCard>
	);
}
