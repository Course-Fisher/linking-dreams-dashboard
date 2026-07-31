import type { ReportReason, ReportStatus, ThreadType } from "./constants";

export interface IForumAuthor {
	id: string;
	name: string;
	image?: string | null;
}

export interface IForumFile {
	id: string;
	url: string;
	name?: string | null;
}

interface IHideable {
	isHidden: boolean;
	hiddenReason?: string | null;
	hiddenAt?: string | null;
}

export interface IForumThreadListItem extends IHideable {
	id: number;
	courseId: number;
	scope: "course" | "section" | "lesson" | "student";
	sectionId: number | null;
	lessonId: number | null;
	type: ThreadType;
	title: string;
	body: string;
	isPinned: boolean;
	isLocked: boolean;
	upvoteCount: number;
	replyCount: number;
	hasUpvoted: boolean;
	lastActivityAt: string;
	createdAt: string;
	updatedAt: string;
	author?: IForumAuthor;
	section?: { id: number; title: string } | null;
	files: IForumFile[];
}

export interface IForumPost extends IHideable {
	id: number;
	threadId: number;
	parentId: number | null;
	depth: number;
	body: string;
	isAnswer: boolean;
	upvoteCount: number;
	hasUpvoted: boolean;
	createdAt: string;
	updatedAt: string;
	author?: IForumAuthor;
	files: IForumFile[];
}

export interface IForumThread extends IForumThreadListItem {
	canManage: boolean;
	lesson?: { id: number; title: string } | null;
	posts: IForumPost[];
}

export interface IForumPostNode extends IForumPost {
	children: IForumPostNode[];
}

export interface IForumReport {
	id: number;
	courseId: number;
	targetType: "thread" | "post";
	targetId: number;
	reason: ReportReason;
	details: string | null;
	status: ReportStatus;
	resolutionNote: string | null;
	resolvedAt: string | null;
	createdAt: string;
	course?: { id: number; title: string };
	reporter?: IForumAuthor;
	resolvedBy?: { id: string; name: string } | null;
	target:
		| ({ id: number; body: string; isHidden: boolean; title?: string } & {
				author?: IForumAuthor;
		  })
		| null;
}

export interface IVoteResult {
	upvoteCount: number;
	hasUpvoted: boolean;
}
