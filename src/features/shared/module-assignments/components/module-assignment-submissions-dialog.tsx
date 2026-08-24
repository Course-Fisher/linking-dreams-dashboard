"use client";

import { useQuery } from "@tanstack/react-query";
import { PaperclipIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { RichTextContent } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { formatDateTime } from "#/lib/date";
import {
	getModuleAssignmentSubmissionsOptions,
	useGradeModuleSubmission,
} from "../submissions-api";
import type { IModuleAssignment, IModuleAssignmentSubmission } from "../types";

const gradeSchema = z.object({
	score: z.number().min(0, "Score can't be negative").nullable(),
	feedback: z.string(),
});

function SubmissionRow({
	submission,
	assignmentId,
}: {
	submission: IModuleAssignmentSubmission;
	assignmentId: string;
}) {
	const gradeMutation = useGradeModuleSubmission(assignmentId);

	const form = useAppForm({
		defaultValues: {
			score: submission.score !== null ? Number(submission.score) : null,
			feedback:
				typeof submission.metadata?.feedback === "string"
					? submission.metadata.feedback
					: "",
		},
		validators: { onSubmit: gradeSchema },
		onSubmit: async ({ value }) => {
			gradeMutation.mutate({
				id: submission.id,
				data: { score: value.score ?? undefined, feedback: value.feedback },
			});
		},
	});

	return (
		<div className="flex flex-col gap-2 rounded-lg border p-3">
			<div className="flex items-center justify-between gap-2">
				<div className="flex flex-col">
					<span className="text-sm font-medium">
						{submission.student?.name ?? submission.studentId}
					</span>
					<span className="text-xs text-muted-foreground">
						{submission.student?.email}
					</span>
				</div>
				<Badge variant={submission.status === "graded" ? "default" : "outline"}>
					{submission.status === "graded" ? "Graded" : "Submitted"}
				</Badge>
			</div>

			{(submission.files?.length ?? 0) > 0 && (
				<div className="flex flex-col gap-1">
					{submission.files.map((file) => (
						<a
							key={file.id}
							href={file.url}
							target="_blank"
							rel="noopener noreferrer"
							className="text-xs text-primary underline underline-offset-2"
						>
							{file.url}
						</a>
					))}
				</div>
			)}

			<form.AppField name="feedback">
				{(field) => (
					<field.TextareaField
						placeholder="Feedback / comment for the student (optional)"
						rows={2}
					/>
				)}
			</form.AppField>

			<div className="flex items-center gap-2">
				<form.AppField name="score">
					{(field) => (
						<field.NumberField placeholder="Score" min={0} className="w-28" />
					)}
				</form.AppField>
				<Button
					size="sm"
					disabled={gradeMutation.isPending}
					onClick={() => form.handleSubmit()}
				>
					{gradeMutation.isPending && <Spinner />}
					Save grade
				</Button>
			</div>
		</div>
	);
}

export function ModuleAssignmentSubmissionsDialog({
	assignment,
	isOpen,
	onOpenChange,
}: {
	assignment: IModuleAssignment;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const persona = usePersona();
	const { data, isLoading } = useQuery(
		getModuleAssignmentSubmissionsOptions(persona, assignment.id),
	);
	const submissions = data ?? [];

	return (
		<ViewDialog
			title={assignment.title}
			description="Assignment details and student submissions"
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<div className="flex flex-col gap-4">
				<div className="flex flex-col gap-2 rounded-lg border bg-muted/20 p-3">
					{assignment.description ? (
						<RichTextContent
							html={assignment.description}
							className="text-sm"
						/>
					) : (
						<p className="text-sm text-muted-foreground">No description.</p>
					)}
					{(assignment.dueAt || assignment.maxScore != null) && (
						<div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
							{assignment.dueAt && (
								<span>Due {formatDateTime(assignment.dueAt)}</span>
							)}
							{assignment.maxScore != null && (
								<span>Worth {assignment.maxScore} points</span>
							)}
						</div>
					)}
					{(assignment.files?.length ?? 0) > 0 && (
						<div className="flex flex-col gap-1">
							{assignment.files.map((file) => (
								<a
									key={file.id}
									href={file.url}
									target="_blank"
									rel="noopener noreferrer"
									className="flex items-center gap-2 text-xs text-primary underline underline-offset-2"
								>
									<PaperclipIcon className="size-3.5 shrink-0" />
									<span className="truncate">{file.url.split("/").pop()}</span>
								</a>
							))}
						</div>
					)}
				</div>

				<div className="flex flex-col gap-2">
					<h3 className="text-sm font-bold">Submissions</h3>
					{isLoading ? (
						<Spinner />
					) : submissions.length === 0 ? (
						<EmptyState title="No submissions yet" />
					) : (
						<div className="flex flex-col gap-2">
							{submissions.map((submission) => (
								<SubmissionRow
									key={submission.id}
									submission={submission}
									assignmentId={assignment.id}
								/>
							))}
						</div>
					)}
				</div>
			</div>
		</ViewDialog>
	);
}
