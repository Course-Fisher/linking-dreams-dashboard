"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SectionList } from "#/features/admin/courses/components/section-list";
import { useCreateSection } from "#/features/admin/courses/mutations";
import { getSectionsOptions } from "#/features/admin/courses/queries";
import { CurriculumEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { SectionForm } from "#/features/shared/courses/components/section-form";
import { useHasPermission } from "#/features/shared/organization/use-permission";

export function CourseSectionTab({
	courseId,
	courseIsFree,
	courseIsPublished,
}: {
	courseId: string;
	courseIsFree?: boolean;
	courseIsPublished?: boolean;
}) {
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const canCreate = useHasPermission("courses", "create");
	const { data, isLoading, isError, refetch } = useQuery(
		getSectionsOptions(courseId),
	);
	const createMutation = useCreateSection(courseId, () =>
		setIsCreateOpen(false),
	);
	const sections = data?.data ?? [];

	return (
		<>
			<ListCard
				title="Curriculum"
				description="Sections and lectures for this course."
				action={
					canCreate && (
						<IconAction
							label="Add section"
							tooltip="Add section"
							onClick={() => setIsCreateOpen(true)}
						>
							<PlusIcon />
						</IconAction>
					)
				}
				isLoading={isLoading}
				isError={isError}
				isEmpty={!isError && sections.length === 0}
				loading={
					<LoadingState
						art={<CurriculumEmptyArt />}
						text="Loading curriculum…"
					/>
				}
				error={
					<ErrorState
						text="Couldn't load this course's curriculum."
						reset={() => refetch()}
					/>
				}
				empty={
					<EmptyState art={<CurriculumEmptyArt />} title="No curriculum yet" />
				}
			>
				<SectionList
					sections={sections}
					courseId={courseId}
					courseIsFree={courseIsFree}
					courseIsPublished={courseIsPublished}
				/>
			</ListCard>

			{isCreateOpen && (
				<FormDialog
					title="Add section"
					description="Group related lessons into a section of your course."
					open={isCreateOpen}
					onOpenChange={setIsCreateOpen}
				>
					<SectionForm
						onSubmit={(values) => createMutation.mutate(values)}
						isPending={createMutation.isPending}
						onCancel={() => setIsCreateOpen(false)}
						courseIsFree={courseIsFree}
						courseIsPublished={courseIsPublished}
					/>
				</FormDialog>
			)}
		</>
	);
}
