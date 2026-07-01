"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarClockIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { TabCard } from "#/components/shared/tab-card";
import { Button } from "#/components/ui/button";
import { CardContent } from "#/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { useCreateSession } from "#/features/shared/attendance/mutations";
import { getCourseSessionsOptions } from "#/features/shared/attendance/queries";
import { SessionForm } from "./session-form";
import { SessionItem } from "./session-item";

export function CourseAttendanceTab({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getCourseSessionsOptions(courseId));
	const createMutation = useCreateSession(courseId, () => setIsOpen(false));

	const sessions = data?.data ?? [];

	const addSessionDialog = (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<Button className="gap-1.5">
					<PlusIcon className="size-4" />
					Add session
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Create Session</DialogTitle>
					<DialogDescription>
						Schedule a live class session and track attendance for it.
					</DialogDescription>
				</DialogHeader>
				<SessionForm
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
				/>
			</DialogContent>
		</Dialog>
	);

	return (
		<TabCard
			icon={<CalendarClockIcon className="size-5" />}
			title="Attendance"
			description="Schedule live sessions and mark student attendance."
			action={addSessionDialog}
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={sessions.length === 0}
					emptyIcon={<CalendarClockIcon className="size-8" />}
					emptyTitle="No sessions scheduled"
					emptyDescription="Schedule a live session to start tracking attendance."
					emptyAction={addSessionDialog}
				>
					<div className="flex flex-col gap-2">
						{sessions.map((session) => (
							<SessionItem
								key={session.id}
								item={session}
								courseId={courseId}
							/>
						))}
					</div>
				</AsyncListContent>
			</CardContent>
		</TabCard>
	);
}
