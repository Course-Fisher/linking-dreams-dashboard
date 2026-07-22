"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { EnrollmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { getModuleRosterOptions } from "#/features/shared/module-attendance/queries";
import { StudentProgressDialog } from "#/features/shared/students/components/student-progress-dialog";

export function ModuleStudentsPanel({
	courseId,
	moduleId,
}: {
	courseId: string;
	moduleId: string;
}) {
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleRosterOptions(moduleId),
	);
	const [selectedStudent, setSelectedStudent] = useState<{
		id: string;
		name: string;
	} | null>(null);

	const students = data ?? [];

	return (
		<ListCard
			fill
			className="py-0"
			title="Students"
			description="Students enrolled in this live class."
			isLoading={isLoading}
			isError={isError}
			isEmpty={!isError && students.length === 0}
			loading={<LoadingState text="Loading students…" />}
			error={
				<ErrorState
					text="We couldn't load students. Please try again."
					reset={() => refetch()}
				/>
			}
			empty={
				<EmptyState
					art={<EnrollmentsEmptyArt />}
					title="No students enrolled in this live class yet."
				/>
			}
		>
			<div className="flex flex-col">
				{students.map((student) => (
					<div key={student.studentId} className="flex items-center gap-2 py-2">
						<Avatar className="size-7 shrink-0">
							<AvatarImage src={undefined} alt={student.name} />
							<AvatarFallback className="text-xs font-semibold uppercase">
								{student.name.charAt(0)}
							</AvatarFallback>
						</Avatar>
						<div className="min-w-0 flex-1">
							<button
								type="button"
								className="block truncate text-left text-sm font-medium hover:underline"
								onClick={() =>
									setSelectedStudent({
										id: student.studentId,
										name: student.name,
									})
								}
							>
								{student.name}
							</button>
							<p className="truncate text-xs text-muted-foreground">
								{student.email}
							</p>
						</div>
					</div>
				))}
			</div>

			{selectedStudent && (
				<StudentProgressDialog
					studentId={selectedStudent.id}
					studentName={selectedStudent.name}
					courseId={courseId}
					open={!!selectedStudent}
					onOpenChange={(open) => {
						if (!open) setSelectedStudent(null);
					}}
				/>
			)}
		</ListCard>
	);
}
