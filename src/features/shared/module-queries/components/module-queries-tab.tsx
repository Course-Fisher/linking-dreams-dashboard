"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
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
import {
	QaEmptyArt,
	QaLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { getModuleQueriesOptions } from "../queries";
import type { IModuleQueryListItem } from "../types";
import { ModuleQueryThread } from "./module-query-thread";

function ThreadRow({
	item,
	isActive,
	onSelect,
}: {
	item: IModuleQueryListItem;
	isActive: boolean;
	onSelect: () => void;
}) {
	return (
		<Message>
			<MessageContent>
				<MessageHeader>
					<span className="line-clamp-1">
						{item.student?.name ?? "Student"}
					</span>
				</MessageHeader>
				<Bubble variant={isActive ? "tinted" : "muted"} className="w-full">
					<BubbleContent asChild className="w-full">
						<button type="button" onClick={onSelect} className="text-left">
							<div className="flex items-center justify-between gap-2">
								<span className="line-clamp-1 text-sm font-medium">
									{item.student?.email ?? item.studentId}
								</span>
								<Badge variant={item.isResolved ? "default" : "outline"}>
									{item.isResolved ? "Resolved" : "Open"}
								</Badge>
							</div>
						</button>
					</BubbleContent>
				</Bubble>
			</MessageContent>
		</Message>
	);
}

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
				<h3 className="text-sm font-bold leading-none">Private queries</h3>
				<p className="mt-1 text-xs text-muted-foreground">
					Reply to student questions and mark threads resolved.
				</p>
			</div>
			<div className="grid h-96 grid-cols-1 gap-0 overflow-hidden rounded-lg border md:grid-cols-[20rem_1fr]">
				<ScrollArea className="min-h-0 border-b px-4 md:border-b-0 md:border-r">
					<MessageGroup className="gap-2 py-2">
						{threads.map((item) => (
							<ThreadRow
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
							<ModuleQueryThread
								moduleId={moduleId}
								queryId={selectedId}
								canResolve
							/>
						) : (
							<div className="flex h-full items-center justify-center py-12 text-center text-sm text-muted-foreground">
								Select a thread to view the conversation
							</div>
						)}
					</div>
				</ScrollArea>
			</div>
		</div>
	);
}
