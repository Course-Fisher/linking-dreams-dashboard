"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChatConversationList } from "#/components/shared/chat/chat-conversation-list";
import {
	ChatEmptyPane,
	ChatLayout,
} from "#/components/shared/chat/chat-layout";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import {
	QaEmptyArt,
	QaLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { getModuleQueriesOptions } from "../queries";
import { ModuleQueryThread } from "./module-query-thread";

export function ModuleQueriesTab({ moduleId }: { moduleId: string }) {
	const { data, isLoading } = useQuery(getModuleQueriesOptions(moduleId));
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const threads = data?.data ?? [];

	if (isLoading) {
		return <LoadingState art={<QaLoadingArt />} text="Loading queries…" />;
	}

	if (threads.length === 0) {
		return (
			<EmptyState
				art={<QaEmptyArt />}
				title="No student queries for this live class yet."
			/>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<div>
				<h3 className="font-heading text-sm font-bold tracking-tight">
					Private queries
				</h3>
				<p className="mt-1 text-xs text-muted-foreground">
					Reply to student questions and mark threads resolved.
				</p>
			</div>
			<ChatLayout
				className="h-[32rem]"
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
		</div>
	);
}
