"use client";

import { formatDate } from "date-fns";
import {
	ClipboardCheckIcon,
	LinkIcon,
	PencilIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/components/ui/item";
import {
	useDeleteSession,
	useUpdateSession,
} from "#/features/shared/attendance/mutations";
import type { IClassSession } from "#/features/shared/attendance/types";
import { MarkAttendanceDialog } from "./mark-attendance-dialog";
import { SessionForm } from "./session-form";

export function SessionItem({
	item,
	courseId,
}: {
	item: IClassSession;
	courseId: string;
}) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isAttendanceOpen, setIsAttendanceOpen] = useState(false);

	const updateMutation = useUpdateSession(courseId, () => setIsEditOpen(false));
	const deleteMutation = useDeleteSession(courseId);

	return (
		<>
			<Item variant="outline">
				<ItemContent>
					<ItemTitle className="line-clamp-1">{item.title}</ItemTitle>
					<ItemDescription>
						{formatDate(item.scheduledAt, "yyyy-MM-dd (hh:mm a)")}
						{item.durationMinutes ? ` · ${item.durationMinutes} min` : ""}
					</ItemDescription>
				</ItemContent>

				<div className="flex shrink-0 items-center gap-0.5">
					{item.meetingUrl && (
						<Button
							variant="ghost"
							size="icon-sm"
							asChild
							aria-label="Join link"
						>
							<a href={item.meetingUrl} target="_blank" rel="noreferrer">
								<LinkIcon />
							</a>
						</Button>
					)}
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label="Mark attendance"
						onClick={() => setIsAttendanceOpen(true)}
					>
						<ClipboardCheckIcon />
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label="Edit session"
						onClick={() => setIsEditOpen(true)}
					>
						<PencilIcon />
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label="Delete session"
						className="text-muted-foreground hover:text-destructive"
						onClick={() => setIsDeleteOpen(true)}
					>
						<Trash2Icon />
					</Button>
				</div>
			</Item>

			<FormDialog
				title="Edit Session"
				description="Update the class session details."
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<SessionForm
					initialValues={item}
					onSubmit={(values) =>
						updateMutation.mutate({ id: String(item.id), payload: values })
					}
					isPending={updateMutation.isPending}
					onCancel={() => setIsEditOpen(false)}
				/>
			</FormDialog>

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(String(item.id))}
				/>
			)}

			{isAttendanceOpen && (
				<MarkAttendanceDialog
					sessionId={String(item.id)}
					sessionTitle={item.title}
					isOpen={isAttendanceOpen}
					onOpenChange={setIsAttendanceOpen}
				/>
			)}
		</>
	);
}
