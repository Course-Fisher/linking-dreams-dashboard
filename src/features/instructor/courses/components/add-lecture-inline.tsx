"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "#/components/ui/drawer";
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
		<Drawer open={isOpen} onOpenChange={setIsOpen}>
			<DrawerTrigger asChild>
				<button
					type="button"
					className="group/add flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-transparent py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
				>
					<PlusIcon className="size-4 transition-transform group-hover/add:rotate-90" />
					Add lecture
				</button>
			</DrawerTrigger>
			<DrawerContent className="lg:max-w-4xl lg:mx-auto">
				<DrawerHeader className="sr-only">
					<DrawerTitle>Add Lesson</DrawerTitle>
					<DrawerDescription>Create a new lesson</DrawerDescription>
				</DrawerHeader>
				<div className="overflow-y-auto p-4">
					<LessonForm
						onSubmit={handleCreate}
						isPending={createMutation.isPending}
						onCancel={() => setIsOpen(false)}
					/>
				</div>
			</DrawerContent>
		</Drawer>
	);
}
