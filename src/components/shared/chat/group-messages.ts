import { isSameDay, isToday, isYesterday } from "date-fns";
import { formatDate } from "#/lib/date";

export interface IChatMessage {
	id: string;
	authorId: string;
	authorName: string;
	authorImage?: string | null;
	createdAt: string;
	body: React.ReactNode;
	isOwn: boolean;
	variant?: "muted" | "tinted" | "outline" | "destructive";
	headerExtra?: React.ReactNode;
	footer?: React.ReactNode;
}

export type ChatGroupItem =
	| { kind: "day"; key: string; label: string }
	| {
			kind: "message";
			key: string;
			message: IChatMessage;
			isFirstOfRun: boolean;
			isLastOfRun: boolean;
	  };

function dayLabel(value: string): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "";
	if (isToday(date)) return "Today";
	if (isYesterday(date)) return "Yesterday";
	return formatDate(date);
}

export function groupMessages(messages: IChatMessage[]): ChatGroupItem[] {
	const items: ChatGroupItem[] = [];

	messages.forEach((message, i) => {
		const prev = messages[i - 1];
		const next = messages[i + 1];

		const prevDate = prev ? new Date(prev.createdAt) : null;
		const date = new Date(message.createdAt);
		const nextDate = next ? new Date(next.createdAt) : null;

		const startsDay =
			!prevDate ||
			Number.isNaN(prevDate.getTime()) ||
			Number.isNaN(date.getTime()) ||
			!isSameDay(prevDate, date);

		if (startsDay) {
			const label = dayLabel(message.createdAt);
			if (label) {
				items.push({ kind: "day", key: `day-${message.id}`, label });
			}
		}

		const endsDay =
			!nextDate ||
			Number.isNaN(nextDate.getTime()) ||
			Number.isNaN(date.getTime()) ||
			!isSameDay(date, nextDate);

		items.push({
			kind: "message",
			key: `message-${message.id}`,
			message,
			isFirstOfRun: startsDay || prev?.authorId !== message.authorId,
			isLastOfRun: endsDay || next?.authorId !== message.authorId,
		});
	});

	return items;
}
