"use client";

import { useQuery } from "@tanstack/react-query";
import { ClipboardListIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { InlineSection } from "#/components/shared/inline-section";
import { Button } from "#/components/ui/button";
import { AssignmentList } from "#/features/admin/courses/components/assignment-list";
import { AssignmentForm } from "#/features/shared/assignments/components/assignment-form";
import { useCreateAssignment } from "#/features/shared/assignments/mutations";
import { getLessonAssignmentsOptions } from "#/features/shared/assignments/queries";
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
				<Button size="sm">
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
		<InlineSection
			title={
				<span className="flex items-center gap-1.5">
					<ClipboardListIcon className="size-3.5" />
					Assignments
				</span>
			}
			description="Manage this lesson's assignments."
			action={actions}
			isLoading={isLoading}
			isEmpty={assignments.length === 0}
			loadingText="Loading assignments…"
			emptyText="No assignments yet."
		>
			<AssignmentList
				assignments={assignments}
				lessonId={lessonId}
				courseId={courseId}
				sectionId={sectionId}
			/>
		</InlineSection>
	);
}
