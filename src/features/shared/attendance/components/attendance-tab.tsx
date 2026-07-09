"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarClockIcon, ChartColumnIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { MessageGroup } from "#/components/ui/message";
import { useCreateSession } from "#/features/shared/attendance/mutations";
import { getCourseSessionsOptions } from "#/features/shared/attendance/queries";
import {
	SessionsEmptyArt,
	SessionsErrorArt,
	SessionsLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { SectionFilter } from "#/features/shared/sections/components/section-filter";
import {
	ALL_SECTIONS_VALUE,
	toSectionFilterParam,
} from "#/features/shared/sections/constants";
import { AttendanceSummaryTable } from "./attendance-summary-table";
import { SessionForm } from "./session-form";
import { SessionItem } from "./session-item";

export function CourseAttendanceTab({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const [isSummaryOpen, setIsSummaryOpen] = useState(false);
	const [sectionFilter, setSectionFilter] = useState(ALL_SECTIONS_VALUE);
	const { data, isLoading, isError, refetch } = useQuery(
		getCourseSessionsOptions(courseId, {
			sectionId: toSectionFilterParam(sectionFilter),
		}),
	);
	const createMutation = useCreateSession(courseId, () => setIsOpen(false));

	const sessions = data?.data ?? [];

	const actions = (
		<div className="flex items-center gap-2">
			<SectionFilter
				courseId={courseId}
				value={sectionFilter}
				onValueChange={setSectionFilter}
			/>
			<Button variant="outline" onClick={() => setIsSummaryOpen(true)}>
				<ChartColumnIcon className="size-4" />
				Summary
			</Button>
			<FormDialog
				title="Create Session"
				description="Schedule a live class session and track attendance for it."
				open={isOpen}
				onOpenChange={setIsOpen}
				trigger={
					<Button className="gap-1.5">
						<PlusIcon className="size-4" />
						Add session
					</Button>
				}
			>
				<SessionForm
					courseId={courseId}
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
					onCancel={() => setIsOpen(false)}
				/>
			</FormDialog>
		</div>
	);

	return (
		<>
			<ListCard
				icon={<CalendarClockIcon className="size-5" />}
				title="Live Classes"
				description="Schedule live sessions and view student attendance."
				action={actions}
				isLoading={isLoading}
				isError={isError}
				isEmpty={sessions.length === 0}
				loading={
					<LoadingState art={<SessionsLoadingArt />} text="Loading sessions…" />
				}
				error={
					<ErrorState
						art={<SessionsErrorArt />}
						text="Couldn't load live classes."
						reset={refetch}
					/>
				}
				empty={
					<EmptyState
						art={<SessionsEmptyArt />}
						title="No sessions scheduled"
					/>
				}
			>
				<MessageGroup className="gap-3">
					{sessions.map((session) => (
						<SessionItem key={session.id} item={session} courseId={courseId} />
					))}
				</MessageGroup>
			</ListCard>

			<ViewDialog
				title="Attendance summary"
				description="Each student's attendance across all sessions in this course."
				open={isSummaryOpen}
				onOpenChange={setIsSummaryOpen}
			>
				<AttendanceSummaryTable courseId={courseId} />
			</ViewDialog>
		</>
	);
}
