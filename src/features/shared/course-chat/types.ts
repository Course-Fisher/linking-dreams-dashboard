export interface IChatAuthor {
	id: string;
	name: string;
	image?: string | null;
}

export interface IChatFile {
	id: string;
	url: string;
	name?: string | null;
}

export interface IChatMessageRow {
	id: number;
	courseId: number;
	authorId: string;
	author?: IChatAuthor;
	body: string;
	parentId: number | null;
	parent?: {
		id: number;
		body: string;
		authorId: string;
		author?: { id: string; name: string };
	} | null;
	files: IChatFile[];
	isEdited: boolean;
	editedAt: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface IChatUnread {
	courseId: number;
	unreadCount: number;
	lastReadMessageId?: number | null;
}

export interface IChatMember {
	id: string;
	name: string;
	image?: string | null;
	role: "student" | "instructor";
}

export interface IChatDeletedEvent {
	id: number;
	courseId: number;
}
