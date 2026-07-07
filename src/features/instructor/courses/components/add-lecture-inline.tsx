"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";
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

export function AddLectureInline({ sectionId }: { sectionId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const createMutation = useCreateLesson(sectionId);

	function handleCreate(values: ICreateLessonPayload) {
		createMutation.mutate(values, { onSuccess: () => setIsOpen(false) });
	}

	return (
		<>
			<button
				type="button"
				onClick={() => setIsOpen(true)}
				className="group/add flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-transparent py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
			>
				<PlusIcon className="size-4 transition-transform group-hover/add:rotate-90" />
				Add lecture
			</button>

			<Dialog open={isOpen} onOpenChange={setIsOpen}>
				<DialogContent className="gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl">
					<DialogHeader className="sr-only">
						<DialogTitle>Add Lesson</DialogTitle>
						<DialogDescription>Create a new lesson</DialogDescription>
					</DialogHeader>
					<LessonForm
						onSubmit={handleCreate}
						isPending={createMutation.isPending}
						onCancel={() => setIsOpen(false)}
					/>
				</DialogContent>
			</Dialog>
		</>
	);
}
