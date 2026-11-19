import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { courseChatKeys } from "./constants";
import {
	fetchChatCourses,
	getChatMembers,
	getChatMessages,
	getChatUnread,
	getChatUnreadForCourse,
} from "./services";

export const getChatMessagesOptions = (courseId: string) =>
	infiniteQueryOptions({
		queryKey: courseChatKeys.messages(courseId),
		queryFn: ({ pageParam }) => getChatMessages(courseId, { page: pageParam }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
		enabled: courseId.length > 0,
	});

export const getChatUnreadForCourseOptions = (courseId: string) =>
	queryOptions({
		queryKey: courseChatKeys.unreadForCourse(courseId),
		queryFn: () => getChatUnreadForCourse(courseId),
		staleTime: 0,
		enabled: courseId.length > 0,
	});

export const getChatUnreadOptions = () =>
	queryOptions({
		queryKey: courseChatKeys.unread(),
		queryFn: getChatUnread,
		staleTime: 0,
		refetchInterval: 30_000,
	});

export const getChatMembersOptions = (courseId: string) =>
	infiniteQueryOptions({
		queryKey: courseChatKeys.members(courseId),
		queryFn: ({ pageParam }) => getChatMembers(courseId, { page: pageParam }),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
		staleTime: 5 * 60 * 1000,
		enabled: courseId.length > 0,
	});

export const getChatCoursesOptions = (persona: Persona) =>
	queryOptions({
		queryKey: courseChatKeys.courses(persona),
		queryFn: () => fetchChatCourses(persona),
		staleTime: 5 * 60 * 1000,
	});
