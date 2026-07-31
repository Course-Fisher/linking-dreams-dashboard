type Id = string | number;

const id = (value: Id) => String(value);

export const forumsKeys = {
	all: ["forums"] as const,
	threads: (courseId: Id, params?: object) =>
		[...forumsKeys.all, "threads", id(courseId), params] as const,
	thread: (threadId: Id) =>
		[...forumsKeys.all, "thread", id(threadId)] as const,
	reports: (params?: object) => [...forumsKeys.all, "reports", params] as const,
};

export const THREAD_TYPES = ["question", "discussion", "announcement"] as const;
export type ThreadType = (typeof THREAD_TYPES)[number];

export const THREAD_TYPE_LABELS: Record<ThreadType, string> = {
	question: "Question",
	discussion: "Discussion",
	announcement: "Announcement",
};

export const THREAD_SORTS = ["latest", "top", "unanswered"] as const;
export type ThreadSort = (typeof THREAD_SORTS)[number];

export const THREAD_SORT_LABELS: Record<ThreadSort, string> = {
	latest: "Latest activity",
	top: "Most upvoted",
	unanswered: "Unanswered",
};

export const REPORT_REASONS = ["spam", "abuse", "off_topic", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
	spam: "Spam or advertising",
	abuse: "Abusive or harassing",
	off_topic: "Off topic",
	other: "Something else",
};

export const REPORT_STATUSES = ["open", "actioned", "dismissed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const MAX_POST_DEPTH = 2;

export const ALL_TYPES_VALUE = "all";
