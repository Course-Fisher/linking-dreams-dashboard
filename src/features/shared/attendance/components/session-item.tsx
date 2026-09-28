"use client";

import {
	CalendarClockIcon,
	LinkIcon,
	PencilIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { Button } from "#/components/ui/button";
import {
	Message,
	MessageContent,
	MessageFooter,
	MessageHeader,
} from "#/components/ui/message";
import {
	useDeleteSession,
	useUpdateSession,
} from "#/features/shared/attendance/mutations";
import type { IClassSession } from "#/features/shared/attendance/types";
import { SectionBadge } from "#/features/shared/sections/components/section-badge";
import { formatDateTime } from "#/lib/date";
import { externalUrl } from "#/lib/utils";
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
			<Message align="end">
				<MessageContent>
					<MessageHeader>
						<CalendarClockIcon className="size-3" />
						<span className="line-clamp-1">{item.title}</span>
						<SectionBadge
							courseId={courseId}
							sectionId={item.sectionId}
							scope={item.scope}
						/>
					</MessageHeader>
					<Bubble variant="outline" className="w-full">
						<BubbleContent asChild className="w-full">
							<button
								type="button"
								className="text-left"
								onClick={() => setIsAttendanceOpen(true)}
							>
								{formatDateTime(item.scheduledAt)}
								{item.durationMinutes ? ` · ${item.durationMinutes} min` : ""}
							</button>
						</BubbleContent>
					</Bubble>
					<MessageFooter className="gap-1">
						{item.meetingUrl && (
							<Button
								variant="ghost"
								size="icon-sm"
								asChild
								aria-label="Join link"
							>
								<a
									href={externalUrl(item.meetingUrl)}
									target="_blank"
									rel="noreferrer"
								>
									<LinkIcon />
								</a>
							</Button>
						)}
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
					</MessageFooter>
				</MessageContent>
			</Message>

			<FormDialog
				title="Edit"
				description="Update the class session details."
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
			>
				<SessionForm
					courseId={courseId}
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
