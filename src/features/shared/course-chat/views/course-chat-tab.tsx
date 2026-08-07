"use client";

import { ListCard } from "#/components/shared/list-card";
import { Badge } from "#/components/ui/badge";
import { CourseChatPanel } from "../components/course-chat-panel";
import { useChatUnreadBadge } from "../hooks/use-chat-unread-badge";

export function CourseChatTab({
	courseId,
	canManage = true,
}: {
	courseId: string;
	canManage?: boolean;
}) {
	const unreadCount = useChatUnreadBadge(courseId);

	return (
		<ListCard
			title="Group chat"
			description="One room for the whole cohort, messages appear live"
			scrollBody={false}
			action={
				unreadCount > 0 ? (
					<Badge variant="info">{unreadCount} unread</Badge>
				) : null
			}
		>
			<CourseChatPanel
				courseId={courseId}
				canManage={canManage}
				className="py-4 max-md:h-[70dvh]"
			/>
		</ListCard>
	);
}
