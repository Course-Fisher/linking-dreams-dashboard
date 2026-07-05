"use client";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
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
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl">
				<DialogHeader className="sr-only">
					<DialogTitle>Add Lesson</DialogTitle>
					<DialogDescription>Create a new lesson</DialogDescription>
				</DialogHeader>
				<LessonForm
					onSubmit={handleCreate}
					isPending={createMutation.isPending}
					onCancel={() => onOpenChange(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
