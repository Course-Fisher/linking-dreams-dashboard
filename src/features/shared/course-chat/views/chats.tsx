"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { ChatConversationList } from "#/components/shared/chat/chat-conversation-list";
import { ChatLayout } from "#/components/shared/chat/chat-layout";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import type { Persona } from "#/lib/persona";
import { CourseChatPanel } from "../components/course-chat-panel";
import { getChatCoursesOptions, getChatUnreadOptions } from "../queries";

export function ChatsView({
	persona,
	courseId,
	onSelect,
}: {
	persona: Persona;
	courseId: string;
	onSelect: (courseId: string, options?: { replace?: boolean }) => void;
}) {
	const { data: courses, isLoading } = useQuery(getChatCoursesOptions(persona));
	const { data: unread } = useQuery(getChatUnreadOptions());

	const unreadByCourse = useMemo(() => {
		const map = new Map<string, number>();
		for (const row of unread ?? []) {
			map.set(String(row.courseId), row.unreadCount);
		}
		return map;
	}, [unread]);

	const conversations = useMemo(
		() =>
			(courses ?? []).map((course) => {
				const count = unreadByCourse.get(String(course.id)) ?? 0;
				return {
					id: String(course.id),
					title: course.title,
					subtitle: count > 0 ? "New messages" : "No new messages",
					badge:
						count > 0 ? (
							<Badge variant="destructive">{count > 99 ? "99+" : count}</Badge>
						) : undefined,
					unreadCount: count,
				};
			}),
		[courses, unreadByCourse],
	);

	const fallbackId =
		conversations.find((item) => item.unreadCount > 0)?.id ??
		conversations[0]?.id ??
		"";

	const isKnown = conversations.some((item) => item.id === courseId);
	const selectedId = isKnown ? courseId : fallbackId;

	useEffect(() => {
		if (selectedId && selectedId !== courseId) {
			onSelect(selectedId, { replace: true });
		}
	}, [selectedId, courseId, onSelect]);

	return (
		<ListCard
			title="Chats"
			description="Message everyone enrolled in a course, in one place"
			scrollBody={false}
			isLoading={isLoading}
			isEmpty={conversations.length === 0}
			loading={<LoadingState text="Loading your chats…" />}
			empty={
				<EmptyState title="A chat room opens as soon as you have a course." />
			}
		>
			<ChatLayout
				className="my-4 min-h-[28rem] flex-1"
				list={
					<ChatConversationList
						conversations={conversations}
						selectedId={selectedId}
						onSelect={(id) => onSelect(id)}
					/>
				}
			>
				{selectedId && (
					<CourseChatPanel
						key={selectedId}
						courseId={selectedId}
						canManage
						className="min-h-0 flex-1 border-0"
					/>
				)}
			</ChatLayout>
		</ListCard>
	);
}
