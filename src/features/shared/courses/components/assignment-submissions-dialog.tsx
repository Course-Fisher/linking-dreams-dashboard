"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import {
	getAssignmentSubmissionsOptions,
	useGradeSubmission,
} from "#/features/shared/courses/submissions-api";
import type { IResourceSubmission } from "#/features/shared/courses/types";

function SubmissionRow({
	submission,
	resourceId,
}: {
	submission: IResourceSubmission;
	resourceId: string;
}) {
	const [score, setScore] = useState(submission.score ?? "");
	const [feedback, setFeedback] = useState(() =>
		typeof submission.metadata?.feedback === "string"
			? submission.metadata.feedback
			: "",
	);
	const gradeMutation = useGradeSubmission(resourceId);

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

			{submission.files.length > 0 && (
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

			<Textarea
				placeholder="Feedback / comment for the student (optional)"
				value={feedback}
				onChange={(e) => setFeedback(e.target.value)}
				rows={2}
			/>

			<div className="flex items-center gap-2">
				<Input
					type="number"
					min={0}
					placeholder="Score"
					value={score}
					onChange={(e) => setScore(e.target.value)}
					className="w-28"
				/>
				<Button
					size="sm"
					disabled={gradeMutation.isPending}
					onClick={() =>
						gradeMutation.mutate({
							id: submission.id,
							data: {
								score: score === "" ? undefined : Number(score),
								feedback,
							},
						})
					}
				>
					{gradeMutation.isPending && <Spinner />}
					Save grade
				</Button>
			</div>
		</div>
	);
}

export function AssignmentSubmissionsDialog({
	resourceId,
	title,
	isOpen,
	onOpenChange,
}: {
	resourceId: string;
	title: string;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { data, isLoading } = useQuery(
		getAssignmentSubmissionsOptions(resourceId),
	);
	const submissions = data ?? [];

	return (
		<EditDialog
			title={`Submissions — ${title}`}
			description="Review and grade student submissions"
			isOpen={isOpen}
			onOpenChange={onOpenChange}
		>
			{isLoading ? (
				<Spinner />
			) : submissions.length === 0 ? (
				<EmptyState title="No submissions yet" />
			) : (
				<div className="flex max-h-96 flex-col gap-2 overflow-y-auto">
					{submissions.map((submission) => (
						<SubmissionRow
							key={submission.id}
							submission={submission}
							resourceId={resourceId}
						/>
					))}
				</div>
			)}
		</EditDialog>
	);
}
