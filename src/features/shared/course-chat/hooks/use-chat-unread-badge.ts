import { useQuery } from "@tanstack/react-query";
import { getChatUnreadForCourseOptions } from "../queries";

export function useChatUnreadBadge(courseId: string): number {
	const { data } = useQuery(getChatUnreadForCourseOptions(courseId));
	return data?.unreadCount ?? 0;
}
