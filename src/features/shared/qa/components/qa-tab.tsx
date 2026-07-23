"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChatConversationList } from "#/components/shared/chat/chat-conversation-list";
import {
	ChatEmptyPane,
	ChatLayout,
} from "#/components/shared/chat/chat-layout";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { QaEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { getCourseQuestionsOptions } from "#/features/shared/qa/queries";
import { SectionBadge } from "#/features/shared/sections/components/section-badge";
import { SectionFilter } from "#/features/shared/sections/components/section-filter";
import {
	ALL_SECTIONS_VALUE,
	toSectionFilterParam,
} from "#/features/shared/sections/constants";
import { QuestionThread } from "./question-thread";

export function CourseQaTab({ courseId }: { courseId: string }) {
	const [sectionFilter, setSectionFilter] = useState(ALL_SECTIONS_VALUE);
	const { data, isLoading } = useQuery(
		getCourseQuestionsOptions(courseId, {
			sectionId: toSectionFilterParam(sectionFilter),
		}),
	);
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const questions = data?.data ?? [];

	return (
		<ListCard
			title="Questions & Answers"
			description="Answer learner questions and mark threads resolved"
			action={
				<SectionFilter
					courseId={courseId}
					value={sectionFilter}
					onValueChange={setSectionFilter}
				/>
			}
			isLoading={isLoading}
			isEmpty={questions.length === 0}
			loading={<LoadingState art={<QaEmptyArt />} text="Loading questions…" />}
			empty={<EmptyState art={<QaEmptyArt />} title="No questions yet" />}
		>
			<ChatLayout
				className="my-4 min-h-0 flex-1"
				list={
					<ChatConversationList
						conversations={questions.map((item) => ({
							id: String(item.id),
							title: item.author?.name ?? "Learner",
							subtitle: item.title,
							timestamp: item.createdAt,
							badge: (
								<div className="flex shrink-0 items-center gap-1">
									<SectionBadge
										courseId={String(item.courseId)}
										sectionId={item.sectionId}
										scope={item.scope}
									/>
									<Badge variant={item.isResolved ? "success" : "warning"}>
										{item.isResolved ? "Resolved" : "Open"}
									</Badge>
								</div>
							),
						}))}
						selectedId={selectedId}
						onSelect={setSelectedId}
					/>
				}
			>
				{selectedId ? (
					<QuestionThread
						key={selectedId}
						courseId={courseId}
						questionId={selectedId}
					/>
				) : (
					<ChatEmptyPane
						title="No question selected"
						description="Pick a question on the left to read the thread and post an answer."
					/>
				)}
			</ChatLayout>
		</ListCard>
	);
}
