"use client";

import { useQuery } from "@tanstack/react-query";
import { MessagesSquareIcon } from "lucide-react";
import { useState } from "react";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { ScrollArea } from "#/components/ui/scroll-area";
import { getCourseQuestionsOptions } from "#/features/shared/qa/queries";
import type { IQaQuestionListItem } from "#/features/shared/qa/types";
import { QuestionThread } from "./question-thread";

function QuestionRow({
	item,
	isActive,
	onSelect,
}: {
	item: IQaQuestionListItem;
	isActive: boolean;
	onSelect: () => void;
}) {
	return (
		<button
			type="button"
			onClick={onSelect}
			className={`flex w-full flex-col gap-1 rounded-lg border p-3 text-left transition-colors hover:bg-muted/50 ${
				isActive ? "border-primary bg-muted/50" : ""
			}`}
		>
			<div className="flex items-center justify-between gap-2">
				<span className="line-clamp-1 text-sm font-medium">{item.title}</span>
				<Badge variant={item.isResolved ? "default" : "outline"}>
					{item.isResolved ? "Resolved" : "Open"}
				</Badge>
			</div>
			<span className="line-clamp-1 text-xs text-muted-foreground">
				{item.author?.name ?? "User"} · {item.answerCount} answer(s)
			</span>
		</button>
	);
}

export function CourseQaTab({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(getCourseQuestionsOptions(courseId));
	const [selectedId, setSelectedId] = useState<string | null>(null);

	return (
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Questions &amp; Answers</CardTitle>
				<CardDescription>
					Answer learner questions and mark threads resolved
				</CardDescription>
			</CardHeader>
			<CardContent className="min-h-0 flex-1 overflow-hidden p-0">
				{isLoading ? (
					<LoadingState />
				) : !data || data.data.length === 0 ? (
					<Empty>
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<MessagesSquareIcon />
							</EmptyMedia>
							<EmptyTitle>No questions yet</EmptyTitle>
							<EmptyDescription>
								Questions learners ask in this course will show up here.
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					<div className="grid min-h-0 flex-1 grid-cols-1 gap-0 md:grid-cols-[20rem_1fr]">
						<ScrollArea className="min-h-0 border-r px-4">
							<div className="flex flex-col gap-2 py-2">
								{data.data.map((item) => (
									<QuestionRow
										key={item.id}
										item={item}
										isActive={selectedId === String(item.id)}
										onSelect={() => setSelectedId(String(item.id))}
									/>
								))}
							</div>
						</ScrollArea>
						<ScrollArea className="min-h-0 px-4">
							<div className="py-2">
								{selectedId ? (
									<QuestionThread courseId={courseId} questionId={selectedId} />
								) : (
									<div className="flex h-full items-center justify-center py-12 text-center text-sm text-muted-foreground">
										Select a question to view the thread
									</div>
								)}
							</div>
						</ScrollArea>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
