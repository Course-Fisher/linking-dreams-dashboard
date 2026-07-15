"use client";

import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { useCreateLesson } from "#/features/instructor/courses/mutations";
import type { ICreateLessonPayload } from "#/features/instructor/courses/schema";
import { LessonForm } from "./lesson-form";

interface AddLectureDialogProps {
	sectionId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function AddLectureDialog({
	sectionId,
	open,
	onOpenChange,
}: AddLectureDialogProps) {
	const createMutation = useCreateLesson(sectionId);

	function handleCreate(values: ICreateLessonPayload) {
		createMutation.mutate(values, { onSuccess: () => onOpenChange(false) });
	}

	return (
		<FormDialog
			title="Add lesson"
			description="Add a lesson to this section."
			open={open}
			onOpenChange={onOpenChange}
		>
			<LessonForm
				onSubmit={handleCreate}
				isPending={createMutation.isPending}
				onCancel={() => onOpenChange(false)}
			/>
		</FormDialog>
	);
}
