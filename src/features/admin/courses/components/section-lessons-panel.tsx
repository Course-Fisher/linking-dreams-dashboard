"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { getLessonsOptions } from "#/features/admin/courses/queries";
import { LessonsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { AddLectureDialog } from "./add-lecture-dialog";
import { LessonList } from "./lesson-list";

export function SectionLessonsPanel({ sectionId }: { sectionId: string }) {
	const [isAddOpen, setIsAddOpen] = useState(false);
	const canCreate = useHasPermission("courses", "create");
	const { data, isLoading, isError, refetch } = useQuery(
		getLessonsOptions(sectionId),
	);
	const lessons = data?.data ?? [];

	return (
		<>
			<ListCard
				fill
				title="Lessons"
				description="Lectures within this section. Drag to reorder."
				action={
					canCreate && (
						<IconAction
							label="Add lecture"
							tooltip="Add lecture"
							onClick={() => setIsAddOpen(true)}
						>
							<PlusIcon />
						</IconAction>
					)
				}
				isLoading={isLoading}
				isError={isError}
				isEmpty={!isError && lessons.length === 0}
				loading={
					<LoadingState art={<LessonsEmptyArt />} text="Loading lectures…" />
				}
				error={
					<ErrorState
						text="Couldn't load the lectures for this section."
						reset={() => refetch()}
					/>
				}
				empty={
					<EmptyState
						art={<LessonsEmptyArt />}
						title="No lessons yet, add your first one."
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
