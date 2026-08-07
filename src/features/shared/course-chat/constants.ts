type Id = string | number;

const id = (value: Id) => String(value);

export const courseChatKeys = {
	all: ["course-chat"] as const,
	messages: (courseId: Id) =>
		[...courseChatKeys.all, "messages", id(courseId)] as const,
	unread: () => [...courseChatKeys.all, "unread"] as const,
	unreadForCourse: (courseId: Id) =>
		[...courseChatKeys.all, "unread", id(courseId)] as const,
	members: (courseId: Id) =>
		[...courseChatKeys.all, "members", id(courseId)] as const,
};

export const CHAT_PAGE_SIZE = 30;

export const MEMBERS_PAGE_SIZE = 50;

export const READ_DEBOUNCE_MS = 1000;
