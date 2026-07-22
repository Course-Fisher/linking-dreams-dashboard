"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { MessageGroup } from "#/components/ui/message";
import {
	NotesEmptyArt,
	NotesLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import {
	useCreateModuleNote,
	useDeleteModuleNote,
	useUpdateModuleNote,
} from "../mutations";
import { getModuleNotesOptions } from "../queries";
import { ModuleNoteForm } from "./module-note-form";
import { ModuleNoteItem } from "./module-note-item";

export function ModuleNotesTab({
	moduleId,
	courseId,
}: {
	moduleId: string;
	courseId: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const canCreate = useHasPermission("courses", "create");
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleNotesOptions(moduleId),
	);
	const createMutation = useCreateModuleNote(moduleId, () => setIsOpen(false));
	const notes = data?.data ?? [];

	const createDialog = canCreate && (
		<FormDialog
			title="Add note"
			description="Share a note with everyone in this live class, or specific students."
			open={isOpen}
			onOpenChange={setIsOpen}
			trigger={
				<Button size="sm">
					<PlusIcon />
					Create
				</Button>
			}
		>
			<ModuleNoteForm
				courseId={courseId}
				onSubmit={(values) => createMutation.mutate({ ...values, moduleId })}
				isPending={createMutation.isPending}
				onCancel={() => setIsOpen(false)}
			/>
		</FormDialog>
	);

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-3">
			{createDialog && <div className="flex justify-end">{createDialog}</div>}

			<div className="flex min-h-0 flex-1 flex-col">
				{isLoading ? (
					<LoadingState art={<NotesLoadingArt />} text="Loading notes…" />
				) : isError ? (
					<ErrorState text="Couldn't load notes." reset={() => refetch()} />
				) : notes.length === 0 ? (
					<EmptyState art={<NotesEmptyArt />} title="No notes yet" />
				) : (
					<MessageGroup className="gap-3">
						{notes.map((item) => (
							<ModuleNoteItem
								key={item.id}
								item={item}
								moduleId={moduleId}
								courseId={courseId}
								useUpdateModuleNote={useUpdateModuleNote}
								useDeleteModuleNote={useDeleteModuleNote}
							/>
						))}
					</MessageGroup>
				)}
			</div>
		</div>
	);
}
