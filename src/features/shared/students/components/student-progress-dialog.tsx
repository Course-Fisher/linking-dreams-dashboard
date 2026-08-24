import { useQuery } from "@tanstack/react-query";
import { PaperclipIcon } from "lucide-react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { Badge } from "#/components/ui/badge";
import { Progress } from "#/components/ui/progress";
import { Skeleton } from "#/components/ui/skeleton";
import { usePersona } from "#/features/shared/organization/current-access-context";
import {
	getStudentAssignmentSubmissionsOptions,
	getStudentPerformanceReportOptions,
} from "#/features/shared/students/queries";
import { formatDateTime } from "#/lib/date";

function StatRow({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex items-center justify-between text-sm">
			<span className="text-muted-foreground">{label}</span>
			<span className="font-medium">{value}</span>
		</div>
	);
}

function ProgressSkeleton() {
	return (
		<div className="flex flex-col gap-3 rounded-lg border p-3">
			<div className="flex flex-col gap-1">
				<div className="flex items-center justify-between">
					<Skeleton className="h-4 w-28" />
					<Skeleton className="h-4 w-10" />
				</div>
				<Skeleton className="h-1 w-full" />
			</div>
			{["submitted", "score", "attendance"].map((row) => (
				<div key={row} className="flex items-center justify-between">
					<Skeleton className="h-4 w-32" />
					<Skeleton className="h-4 w-12" />
				</div>
			))}
		</div>
	);
}

function SubmissionsSkeleton() {
	return (
		<div className="flex flex-col gap-2">
			{["a", "b"].map((row) => (
				<div key={row} className="flex flex-col gap-2 rounded-lg border p-3">
					<div className="flex items-center justify-between gap-2">
						<Skeleton className="h-4 w-40" />
						<Skeleton className="h-5 w-16 rounded-full" />
					</div>
					<Skeleton className="h-3 w-36" />
				</div>
			))}
		</div>
	);
}

export function StudentProgressDialog({
	studentId,
	studentName,
	courseId,
	open,
	onOpenChange,
}: {
	studentId: string;
	studentName: string;
	courseId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const persona = usePersona();
	const { data: report, isLoading: isReportLoading } = useQuery(
		getStudentPerformanceReportOptions(persona, studentId, courseId),
	);
	const { data: submissions, isLoading: isSubmissionsLoading } = useQuery(
		getStudentAssignmentSubmissionsOptions(persona, studentId, courseId),
	);

	return (
		<ViewDialog
			title={studentName}
			description="Progress and assignment submissions in this course"
			open={open}
			onOpenChange={onOpenChange}
		>
			<div className="flex flex-col gap-6">
				<div className="flex flex-col gap-3">
					<h3 className="text-sm font-bold">Progress</h3>
					{isReportLoading ? (
						<ProgressSkeleton />
					) : report ? (
						<div className="flex flex-col gap-3 rounded-lg border p-3">
							<div className="flex flex-col gap-1">
								<div className="flex items-center justify-between text-sm">
									<span className="text-muted-foreground">
										Lessons completed
									</span>
									<span className="font-medium">
										{report.overallProgress.lessonsCompleted}/
										{report.overallProgress.totalLessons}
									</span>
								</div>
								<Progress value={report.overallProgress.progressPercent} />
							</div>
							<StatRow
								label="Assignments submitted"
								value={`${report.assignments.submitted}/${report.assignments.total}`}
							/>
							{report.assignments.averageScore != null && (
								<StatRow
									label="Average score"
									value={String(report.assignments.averageScore)}
								/>
							)}
							<StatRow
								label="Attendance"
								value={`${report.attendance.percentage}%`}
							/>
						</div>
					) : null}
				</div>

				<div className="flex flex-col gap-3">
					<h3 className="text-sm font-bold">Assignment submissions</h3>
					{isSubmissionsLoading ? (
						<SubmissionsSkeleton />
					) : !submissions || submissions.length === 0 ? (
						<p className="text-sm text-muted-foreground">No submissions yet.</p>
					) : (
						<div className="flex flex-col gap-2">
							{submissions.map((submission) => (
								<div
									key={submission.id}
									className="flex flex-col gap-2 rounded-lg border p-3"
								>
									<div className="flex items-center justify-between gap-2">
										<span className="text-sm font-medium">
											{submission.assignment.title}
										</span>
										<Badge
											variant={
												submission.status === "graded" ? "default" : "outline"
											}
										>
											{submission.status === "graded"
												? `Graded${submission.score ? ` · ${submission.score}` : ""}`
												: "Submitted"}
										</Badge>
									</div>
									<span className="text-xs text-muted-foreground">
										Submitted {formatDateTime(submission.submittedAt)}
									</span>
									{(submission.files?.length ?? 0) > 0 && (
										<div className="flex flex-col gap-1">
											{submission.files.map((file) => (
												<a
													key={file.id}
													href={file.url}
													target="_blank"
													rel="noopener noreferrer"
													className="flex items-center gap-2 text-xs text-primary underline underline-offset-2"
												>
													<PaperclipIcon className="size-3.5 shrink-0" />
													<span className="truncate">
														{file.url.split("/").pop()}
													</span>
												</a>
											))}
										</div>
									)}
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</ViewDialog>
	);
}
