"use client";

import { useQuery } from "@tanstack/react-query";
import { PlayIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { getLessonsOptions } from "#/features/instructor/courses/queries";
import { LessonsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { AddLectureDialog } from "./add-lecture-dialog";
import { LessonList } from "./lesson-list";

export function SectionLessonsPanel({ sectionId }: { sectionId: string }) {
	const [isAddOpen, setIsAddOpen] = useState(false);
	const { data, isLoading } = useQuery(getLessonsOptions(sectionId));
	const lessons = data?.data ?? [];

	return (
		<>
			<ListCard
				fill={false}
				icon={<PlayIcon className="size-5" />}
				title="Lessons"
				description="Lectures within this section. Drag to reorder."
				action={
					<Button onClick={() => setIsAddOpen(true)}>
						<PlusIcon />
						Add lecture
					</Button>
				}
				isLoading={isLoading}
				isEmpty={lessons.length === 0}
				loading={
					<LoadingState art={<LessonsEmptyArt />} text="Loading lectures…" />
				}
				empty={
					<EmptyState
						art={<LessonsEmptyArt />}
						title="No lectures yet — add your first one."
					/>
				}
			>
				<LessonList lessons={lessons} sectionId={sectionId} />
			</ListCard>

			<AddLectureDialog
				sectionId={sectionId}
				open={isAddOpen}
				onOpenChange={setIsAddOpen}
			/>
		</>
	);
}
