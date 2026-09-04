"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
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
	cardClassName,
}: {
	moduleId: string;
	courseId: string;
	cardClassName?: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const canCreate = useHasPermission("courses", "create");
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleNotesOptions(moduleId),
	);
	const createMutation = useCreateModuleNote(moduleId, () => setIsOpen(false));
	const notes = data ?? [];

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
		<ListCard
			cardClassName={cardClassName}
			title="Notes"
			action={createDialog}
			isLoading={isLoading}
			isError={isError}
			isEmpty={notes.length === 0}
			loading={<LoadingState art={<NotesLoadingArt />} text="Loading notes…" />}
			error={<ErrorState text="Couldn't load notes." reset={() => refetch()} />}
			empty={<EmptyState art={<NotesEmptyArt />} title="No notes yet" />}
		>
			<div className="flex flex-col gap-3">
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
			</div>
		</ListCard>
	);
}
