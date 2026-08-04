"use client";

import {
	FlagIcon,
	MessageCircleIcon,
	MessageSquareTextIcon,
	PlusIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group";
import { CourseChatPanel } from "#/features/shared/course-chat/components/course-chat-panel";
import { useChatUnreadBadge } from "#/features/shared/course-chat/hooks/use-chat-unread-badge";
import {
	ChatArt,
	DiscussionArt,
	ReportArt,
} from "#/features/shared/courses/components/stepper/illustrations";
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

const slide = {
	enter: (d: number) => ({ opacity: 0, x: d * 24 }),
	center: { opacity: 1, x: 0 },
	exit: (d: number) => ({ opacity: 0, x: d * -24 }),
};

const transition = { type: "spring" as const, stiffness: 260, damping: 28 };

const VIEW_ART: Record<ForumView, typeof DiscussionArt> = {
	discussions: DiscussionArt,
	chat: ChatArt,
	reports: ReportArt,
};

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

	const Art = VIEW_ART[view];

	const description =
		view === "reports"
			? "Threads and replies learners have flagged for review"
			: view === "chat"
				? "One room for the whole cohort, messages appear live"
				: selectedId
					? "Reply, moderate, or go back to the thread list"
					: "Threads, replies and upvotes for this course";

	return (
		<>
			<div className="flex flex-col gap-3 border-b bg-muted/30 px-5 py-4 sm:px-8">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 className="text-lg font-bold tracking-tight text-foreground">
							Forums
						</h2>
						<p className="text-sm text-muted-foreground">{description}</p>
					</div>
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
			</div>

			<div className="grid min-h-0 flex-1 lg:grid-cols-2">
				<div className="relative hidden items-center justify-center overflow-hidden border-r bg-muted/30 p-8 lg:flex">
					<AnimatePresence mode="wait">
						<motion.div
							key={view}
							custom={view === "discussions" ? 1 : -1}
							variants={slide}
							initial="enter"
							animate="center"
							exit="exit"
							transition={transition}
							className="flex w-full items-center justify-center"
						>
							<Art />
						</motion.div>
					</AnimatePresence>
				</div>

				<div className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
					<div className="mb-4 flex justify-center pt-4 lg:hidden">
						<Art className="max-w-[160px]" />
					</div>

					<AnimatePresence mode="wait">
						<motion.div
							key={view}
							custom={view === "discussions" ? 1 : -1}
							variants={slide}
							initial="enter"
							animate="center"
							exit="exit"
							transition={transition}
							className="flex min-h-0 flex-1 flex-col px-4 pb-4"
						>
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
						</motion.div>
					</AnimatePresence>
				</div>
			</div>

			<ForumThreadForm
				courseId={courseId}
				open={formOpen}
				onOpenChange={setFormOpen}
			/>
		</>
	);
}
