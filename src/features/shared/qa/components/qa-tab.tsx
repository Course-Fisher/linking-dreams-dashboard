"use client";

import { useQuery } from "@tanstack/react-query";
import { MessagesSquareIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import {
	Message,
	MessageContent,
	MessageGroup,
	MessageHeader,
} from "#/components/ui/message";
import { ScrollArea } from "#/components/ui/scroll-area";
import { QaEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { getCourseQuestionsOptions } from "#/features/shared/qa/queries";
import type { IQaQuestionListItem } from "#/features/shared/qa/types";
import { SectionBadge } from "#/features/shared/sections/components/section-badge";
import { SectionFilter } from "#/features/shared/sections/components/section-filter";
import {
	ALL_SECTIONS_VALUE,
	toSectionFilterParam,
} from "#/features/shared/sections/constants";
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
		<Message>
			<MessageContent>
				<MessageHeader>
					<span className="line-clamp-1">{item.author?.name ?? "User"}</span>
					<span className="ml-auto shrink-0">{item.answerCount} answer(s)</span>
				</MessageHeader>
				<Bubble variant={isActive ? "tinted" : "muted"} className="w-full">
					<BubbleContent asChild className="w-full">
						<button type="button" onClick={onSelect} className="text-left">
							<div className="flex items-center justify-between gap-2">
								<span className="line-clamp-1 text-sm font-medium">
									{item.title}
								</span>
								<div className="flex shrink-0 items-center gap-1">
									<SectionBadge
										courseId={String(item.courseId)}
										sectionId={item.sectionId}
										scope={item.scope}
									/>
									<Badge variant={item.isResolved ? "default" : "outline"}>
										{item.isResolved ? "Resolved" : "Open"}
									</Badge>
								</div>
							</div>
						</button>
					</BubbleContent>
				</Bubble>
			</MessageContent>
		</Message>
	);
}

export function CourseQaTab({ courseId }: { courseId: string }) {
	const [sectionFilter, setSectionFilter] = useState(ALL_SECTIONS_VALUE);
	const { data, isLoading } = useQuery(
		getCourseQuestionsOptions(courseId, {
			sectionId: toSectionFilterParam(sectionFilter),
		}),
	);
	const [selectedId, setSelectedId] = useState<string | null>(null);

	return (
		<ListCard
			icon={<MessagesSquareIcon className="size-5" />}
			title="Questions & Answers"
			description="Answer learner questions and mark threads resolved"
			action={
				<SectionFilter
					courseId={courseId}
					value={sectionFilter}
					onValueChange={setSectionFilter}
				/>
			}
			contentClassName="p-0"
			isLoading={isLoading}
			isEmpty={!data || data.data.length === 0}
			loading={<LoadingState art={<QaEmptyArt />} text="Loading questions…" />}
			empty={<EmptyState art={<QaEmptyArt />} title="No questions yet" />}
		>
			<div className="grid min-h-full grid-cols-1 gap-0 md:grid-cols-[20rem_1fr]">
				<ScrollArea className="min-h-0 border-r px-4">
					<MessageGroup className="gap-2 py-2">
						{data?.data.map((item) => (
							<QuestionRow
								key={item.id}
								item={item}
								isActive={selectedId === String(item.id)}
								onSelect={() => setSelectedId(String(item.id))}
							/>
						))}
					</MessageGroup>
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
		</ListCard>
	);
}
