"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "#/components/ui/drawer";
import { LessonForm } from "#/features/shared/courses/components/lesson-form";
import { useCreateLesson } from "#/features/shared/lessons/mutations";
import type { ICreateLessonPayload } from "#/features/shared/lessons/schema";

export function AddLectureInline({
	sectionId,
	isAdmin,
}: {
	sectionId: string;
	isAdmin?: boolean;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const createMutation = useCreateLesson(!!isAdmin, sectionId);

	function handleCreate(values: ICreateLessonPayload) {
		createMutation.mutate(values, { onSuccess: () => setIsOpen(false) });
	}

	return (
		<Drawer open={isOpen} onOpenChange={setIsOpen}>
			<DrawerTrigger asChild>
				<Button variant="ghost" size="sm" className="text-muted-foreground">
					<PlusIcon className="size-4" />
					Add Lecture
				</Button>
			</DrawerTrigger>
			<DrawerContent>
				<DrawerHeader>
					<DrawerTitle>Add Lesson</DrawerTitle>
					<DrawerDescription>Create a new lesson</DrawerDescription>
				</DrawerHeader>
				<div className="overflow-y-auto px-4 pb-4">
					<LessonForm
						onSubmit={handleCreate}
						isPending={createMutation.isPending}
					/>
				</div>
			</DrawerContent>
		</Drawer>
	);
}
