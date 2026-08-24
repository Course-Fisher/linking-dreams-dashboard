"use client";

import { useQuery } from "@tanstack/react-query";
import { UsersIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { getCourseStudentsOptions } from "#/features/shared/courses/queries";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { StudentProgressDialog } from "#/features/shared/students/components/student-progress-dialog";

export function SectionStudentsPanel({
	courseId,
	sectionId,
}: {
	courseId: string;
	sectionId: string;
}) {
	const persona = usePersona();
	const { data, isLoading, isError, refetch } = useQuery(
		getCourseStudentsOptions(persona, courseId, { sectionId, limit: 100 }),
	);
	const [selectedStudent, setSelectedStudent] = useState<{
		id: string;
		name: string;
	} | null>(null);

	const students = data?.data ?? [];

	return (
		<ListCard
			fill
			title="Students"
			description="Students enrolled in this section."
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
					icon={<UsersIcon className="size-5" />}
					title="No students enrolled in this section yet."
				/>
			}
		>
			<div className="flex flex-col">
				{students.map((student) => (
					<div key={student.id} className="flex items-center gap-2 py-2">
						<Avatar className="size-7 shrink-0">
							<AvatarImage
								src={student.image ?? undefined}
								alt={student.name}
							/>
							<AvatarFallback className="text-xs font-semibold uppercase">
								{student.name.charAt(0)}
							</AvatarFallback>
						</Avatar>
						<div className="min-w-0 flex-1">
							<button
								type="button"
								className="block truncate text-left text-sm font-medium hover:underline"
								onClick={() => setSelectedStudent(student)}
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
