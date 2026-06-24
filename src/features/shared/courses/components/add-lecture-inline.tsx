"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "#/components/ui/popover";
import { LessonForm } from "#/features/shared/courses/components/lesson-form";
import { useCreateLesson } from "#/features/shared/lessons/mutations";
import type { ICreateLessonPayload } from "#/features/shared/lessons/schema";

export function AddLectureInline({ sectionId }: { sectionId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const createMutation = useCreateLesson(sectionId);

	function handleCreate(values: ICreateLessonPayload) {
		createMutation.mutate(values, { onSuccess: () => setIsOpen(false) });
	}

	return (
		<Popover open={isOpen} onOpenChange={setIsOpen}>
			<PopoverTrigger asChild>
				<Button variant="ghost" size="sm" className="text-muted-foreground">
					<PlusIcon className="size-4" />
					Add Lecture
				</Button>
			</PopoverTrigger>
			<PopoverContent align="start" className="w-[28rem]">
				<LessonForm onSubmit={handleCreate} isPending={createMutation.isPending} />
			</PopoverContent>
		</Popover>
	);
}
