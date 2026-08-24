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
import {
	QaEmptyArt,
	QaLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { getModuleQueriesOptions } from "../queries";
import { ModuleQueryThread } from "./module-query-thread";

export function ModuleQueriesTab({ moduleId }: { moduleId: string }) {
	const persona = usePersona();
	const { data, isLoading } = useQuery(
		getModuleQueriesOptions(persona, moduleId),
	);
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const threads = data ?? [];

	return (
		<ListCard
			title="Discussion"
			description="Reply to student questions and mark threads resolved."
			isLoading={isLoading}
			isEmpty={threads.length === 0}
			loading={<LoadingState art={<QaLoadingArt />} text="Loading queries…" />}
			empty={
				<EmptyState
					art={<QaEmptyArt />}
					title="No student queries for this live class yet."
				/>
			}
		>
			<ChatLayout
				className="min-h-0 flex-1"
				list={
					<ChatConversationList
						conversations={threads.map((item) => ({
							id: String(item.id),
							title: item.student?.name ?? "Student",
							subtitle: item.student?.email ?? item.studentId,
							timestamp: item.updatedAt,
							badge: (
								<Badge variant={item.isResolved ? "success" : "warning"}>
									{item.isResolved ? "Resolved" : "Open"}
								</Badge>
							),
						}))}
						selectedId={selectedId}
						onSelect={setSelectedId}
					/>
				}
			>
				{selectedId ? (
					<ModuleQueryThread
						key={selectedId}
						moduleId={moduleId}
						queryId={selectedId}
						canResolve
					/>
				) : (
					<ChatEmptyPane
						title="No thread selected"
						description="Pick a student on the left to read and reply to their conversation."
					/>
				)}
			</ChatLayout>
		</ListCard>
	);
}
