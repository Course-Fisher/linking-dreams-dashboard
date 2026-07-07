"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarClockIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { useCreateSession } from "#/features/shared/attendance/mutations";
import { getCourseSessionsOptions } from "#/features/shared/attendance/queries";
import { SessionsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { AttendanceSummaryTable } from "./attendance-summary-table";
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
			<DialogContent className="gap-0 overflow-hidden p-4 sm:max-w-3xl lg:max-w-4xl">
				<DialogHeader className="sr-only">
					<DialogTitle>Create Session</DialogTitle>
					<DialogDescription>
						Schedule a live class session and track attendance for it.
					</DialogDescription>
				</DialogHeader>
				<SessionForm
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
					onCancel={() => setIsOpen(false)}
				/>
			</DialogContent>
		</Dialog>
	);

	return (
		<ListCard
			icon={<CalendarClockIcon className="size-5" />}
			title="Attendance"
			description="Schedule live sessions and mark student attendance."
			action={addSessionDialog}
			isLoading={isLoading}
			isEmpty={sessions.length === 0}
			loading={
				<LoadingState art={<SessionsEmptyArt />} text="Loading sessions…" />
			}
			empty={
				<EmptyState
					art={<SessionsEmptyArt />}
					title="No sessions scheduled"
					action={addSessionDialog}
				/>
			}
		>
			<Tabs defaultValue="sessions">
				<TabsList>
					<TabsTrigger value="sessions">Sessions</TabsTrigger>
					<TabsTrigger value="summary">Summary</TabsTrigger>
				</TabsList>
				<TabsContent value="sessions" className="pt-4">
					<div className="flex flex-col gap-2">
						{sessions.map((session) => (
							<SessionItem
								key={session.id}
								item={session}
								courseId={courseId}
							/>
						))}
					</div>
				</TabsContent>
				<TabsContent value="summary" className="pt-4">
					<AttendanceSummaryTable courseId={courseId} />
				</TabsContent>
			</Tabs>
		</ListCard>
	);
}
