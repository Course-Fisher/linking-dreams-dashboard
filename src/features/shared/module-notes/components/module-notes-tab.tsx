"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { InlineSection } from "#/components/shared/inline-section";
import { Button } from "#/components/ui/button";
import { MessageGroup } from "#/components/ui/message";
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
	const { data, isLoading } = useQuery(getModuleNotesOptions(moduleId));
	const createMutation = useCreateModuleNote(moduleId, () => setIsOpen(false));
	const notes = data?.data ?? [];

	const action = canCreate && (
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
		<InlineSection
			title="Notes"
			description="Manage this live class's notes."
			action={action}
			isLoading={isLoading}
			isEmpty={notes.length === 0}
		>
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
		</InlineSection>
	);
}
