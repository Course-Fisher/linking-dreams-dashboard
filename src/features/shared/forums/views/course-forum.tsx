"use client";

import {
	FlagIcon,
	MessageCircleIcon,
	MessageSquareTextIcon,
	PlusIcon,
} from "lucide-react";
import { useState } from "react";
import { ListCard } from "#/components/shared/list-card";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group";
import { CourseChatPanel } from "#/features/shared/course-chat/components/course-chat-panel";
import { useChatUnreadBadge } from "#/features/shared/course-chat/hooks/use-chat-unread-badge";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { ALL_SECTIONS_VALUE } from "#/features/shared/sections/constants";
import { ForumThreadDetail } from "../components/forum-thread-detail";
import { ForumThreadForm } from "../components/forum-thread-form";
import {
	ForumThreadFilters,
	ForumThreadList,
	type IThreadFilters,
} from "../components/forum-thread-list";
import { ALL_TYPES_VALUE } from "../constants";
import { ForumModerationQueue } from "./moderation-queue";

const DEFAULT_FILTERS: IThreadFilters = {
	search: "",
	sectionFilter: ALL_SECTIONS_VALUE,
	typeFilter: ALL_TYPES_VALUE,
	sort: "latest",
};

type ForumView = "discussions" | "chat" | "reports";

export function CourseForumTab({
	courseId,
	canManage = true,
}: {
	courseId: string;
	canManage?: boolean;
}) {
	const [view, setView] = useState<ForumView>("discussions");
	const [filters, setFilters] = useState(DEFAULT_FILTERS);
	const [selectedId, setSelectedId] = useState<number | null>(null);
	const [formOpen, setFormOpen] = useState(false);

	const unreadCount = useChatUnreadBadge(courseId);
	const canModerate = useHasPermission("forums", "read");

	const description =
		view === "reports"
			? "Threads and replies learners have flagged for review"
			: view === "chat"
				? "One room for the whole cohort, messages appear live"
				: selectedId
					? "Reply, moderate, or go back to the thread list"
					: "Threads, replies and upvotes for this course";

	return (
		<ListCard
			title="Forums"
			description={description}
			action={
				<div className="flex items-center gap-2">
					<ToggleGroup
						type="single"
						size="sm"
						variant="outline"
						value={view}
						onValueChange={(next) => {
							if (next) setView(next as ForumView);
						}}
					>
						<ToggleGroupItem
							value="discussions"
							aria-label="Discussions"
							className="data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
						>
							<MessageSquareTextIcon />
							Discussions
						</ToggleGroupItem>
						<ToggleGroupItem
							value="chat"
							aria-label="Chat"
							className="data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
						>
							<MessageCircleIcon />
							Chat
							{unreadCount > 0 && (
								<Badge variant="info" className="ml-1">
									{unreadCount}
								</Badge>
							)}
						</ToggleGroupItem>
						{canModerate && (
							<ToggleGroupItem
								value="reports"
								aria-label="Reports"
								className="data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
							>
								<FlagIcon />
								Reports
							</ToggleGroupItem>
						)}
					</ToggleGroup>

					{view === "discussions" && !selectedId && (
						<Button size="sm" onClick={() => setFormOpen(true)}>
							<PlusIcon />
							New thread
						</Button>
					)}
				</div>
			}
		>
			<div className="flex min-h-0 flex-1 flex-col gap-4 py-4">
				{view === "reports" ? (
					<ForumModerationQueue courseId={Number(courseId)} />
				) : view === "chat" ? (
					<CourseChatPanel courseId={courseId} canManage={canManage} />
				) : selectedId ? (
					<ForumThreadDetail
						key={selectedId}
						courseId={courseId}
						threadId={String(selectedId)}
						onBack={() => setSelectedId(null)}
					/>
				) : (
					<>
						<ForumThreadFilters
							courseId={courseId}
							filters={filters}
							onChange={setFilters}
						/>
						<ForumThreadList
							courseId={courseId}
							filters={filters}
							onSelect={setSelectedId}
						/>
					</>
				)}
			</div>

			<ForumThreadForm
				courseId={courseId}
				open={formOpen}
				onOpenChange={setFormOpen}
			/>
		</ListCard>
	);
}
