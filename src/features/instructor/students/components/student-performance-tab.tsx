"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CreateDialog } from "#/components/shared/dialog/create-dialog";
import { Badge } from "#/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import { Progress } from "#/components/ui/progress";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { getStudentPerformanceReportOptions } from "../detail-queries";
import type { IStudentCourseProgress } from "../types";
import { RecordPerformanceForm } from "./record-performance-form";

function StatCard({
	label,
	value,
	hint,
}: {
	label: string;
	value: string;
	hint?: string;
}) {
	return (
		<Card>
			<CardHeader className="pb-2">
				<CardTitle className="text-sm font-medium text-muted-foreground">
					{label}
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="text-2xl font-bold tracking-tight">{value}</div>
				{hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
			</CardContent>
		</Card>
	);
}

export function StudentPerformanceTab({
	studentId,
	courses,
}: {
	studentId: string;
	courses: IStudentCourseProgress[];
}) {
	const [courseId, setCourseId] = useState(
		() => courses[0]?.courseId.toString() ?? "",
	);
	const [isRecordOpen, setIsRecordOpen] = useState(false);

	const persona = usePersona();
	const { data } = useQuery(
		getStudentPerformanceReportOptions(persona, studentId, courseId),
	);

	if (courses.length === 0) {
		return (
			<Empty>
				<EmptyTitle>No courses</EmptyTitle>
				<EmptyDescription>
					This student must be enrolled in one of your courses first.
				</EmptyDescription>
			</Empty>
		);
	}

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center justify-between gap-3">
				<Select value={courseId} onValueChange={setCourseId}>
					<SelectTrigger className="w-64">
						<SelectValue placeholder="Select a course" />
					</SelectTrigger>
					<SelectContent>
						{courses.map((c) => (
							<SelectItem key={c.courseId} value={c.courseId.toString()}>
								{c.courseTitle}
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				<CreateDialog
					title="Record Performance"
					description="Add a presentation or participation score"
					isOpen={isRecordOpen}
					onOpenChange={setIsRecordOpen}
				>
					<RecordPerformanceForm
						studentId={studentId}
						courseId={courseId}
						onSuccess={() => setIsRecordOpen(false)}
					/>
				</CreateDialog>
			</div>

			{data && (
				<>
					<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
						<StatCard
							label="Assignments"
							value={`${data.assignments.completionPercent}%`}
							hint={`${data.assignments.submitted}/${data.assignments.total} submitted`}
						/>
						<StatCard
							label="Avg Assignment Score"
							value={
								data.assignments.averageScore !== null
									? data.assignments.averageScore.toFixed(1)
									: "-"
							}
						/>
						<StatCard
							label="Attendance"
							value={`${data.attendance.percentage}%`}
							hint={`${data.attendance.present}/${data.attendance.total} sessions`}
						/>
						<StatCard
							label="Overall Progress"
							value={`${data.overallProgress.progressPercent}%`}
							hint={`${data.overallProgress.lessonsCompleted}/${data.overallProgress.totalLessons} lessons`}
						/>
					</div>

					<Card>
						<CardHeader>
							<CardTitle className="text-sm">
								Presentation &amp; Participation
							</CardTitle>
						</CardHeader>
						<CardContent className="flex flex-col gap-3">
							{data.performance.length === 0 ? (
								<p className="text-sm text-muted-foreground">
									No scores recorded yet.
								</p>
							) : (
								data.performance.map((p) => (
									<div key={p.category} className="flex items-center gap-3">
										<Badge
											variant="outline"
											className="w-28 shrink-0 capitalize"
										>
											{p.category}
										</Badge>
										<Progress
											value={p.averageScore ?? 0}
											className="h-2 flex-1"
										/>
										<span className="w-24 shrink-0 text-right text-xs text-muted-foreground">
											{p.averageScore !== null
												? `${p.averageScore.toFixed(1)} avg`
												: "-"}{" "}
											({p.count})
										</span>
									</div>
								))
							)}
						</CardContent>
					</Card>
				</>
			)}
		</div>
	);
}
