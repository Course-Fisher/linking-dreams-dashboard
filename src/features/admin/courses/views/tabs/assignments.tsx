"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { AssignmentList } from "#/features/admin/courses/components/assignment-list";
import { AssignmentForm } from "#/features/shared/assignments/components/assignment-form";
import { useCreateAssignment } from "#/features/shared/assignments/mutations";
import { getLessonAssignmentsOptions } from "#/features/shared/assignments/queries";
import { AssignmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { useHasPermission } from "#/features/shared/organization/use-permission";

export function LessonAssignmentsTab({
	lessonId,
	courseId,
	sectionId,
}: {
	lessonId: string;
	courseId: string;
	sectionId: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const canCreate = useHasPermission("courses", "create");
	const { data, isLoading } = useQuery(getLessonAssignmentsOptions(lessonId));

	const createMutation = useCreateAssignment(lessonId, () => setIsOpen(false));
	const assignments = data?.data ?? [];

	const actions = canCreate && (
		<FormDialog
			title="Add assignment"
			description="Add an assignment for students to submit work against."
			open={isOpen}
			onOpenChange={setIsOpen}
			trigger={
				<Button>
					<PlusIcon />
					Create
				</Button>
			}
		>
			<AssignmentForm
				courseId={courseId}
				sectionId={sectionId}
				onSubmit={(values) =>
					createMutation.mutate({ ...values, lessonId: Number(lessonId) })
				}
				isPending={createMutation.isPending}
				onCancel={() => setIsOpen(false)}
			/>
		</FormDialog>
	);

	return (
		<ListCard
			fill={false}
			title="Assignments"
			description="Manage this lesson's assignments."
			action={actions}
			isLoading={isLoading}
			isEmpty={assignments.length === 0}
			loading={
				<LoadingState
					art={<AssignmentsEmptyArt />}
					text="Loading assignments…"
				/>
			}
			empty={
				<EmptyState art={<AssignmentsEmptyArt />} title="No assignments yet" />
			}
		>
			<AssignmentList
				assignments={assignments}
				lessonId={lessonId}
				courseId={courseId}
				sectionId={sectionId}
			/>
		</ListCard>
	);
}
