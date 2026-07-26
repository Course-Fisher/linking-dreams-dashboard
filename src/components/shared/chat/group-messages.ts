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
			kind: "run";
			key: string;
			authorId: string;
			authorName: string;
			authorImage?: string | null;
			isOwn: boolean;
			messages: IChatMessage[];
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
	let run: Extract<ChatGroupItem, { kind: "run" }> | null = null;
	let prevDate: Date | null = null;

	for (const message of messages) {
		const date = new Date(message.createdAt);
		const sameDay =
			prevDate &&
			!Number.isNaN(prevDate.getTime()) &&
			!Number.isNaN(date.getTime()) &&
			isSameDay(prevDate, date);

		if (!sameDay) {
			const label = dayLabel(message.createdAt);
			if (label) items.push({ kind: "day", key: `day-${message.id}`, label });
			run = null;
		}

		if (run && run.authorId === message.authorId) {
			run.messages.push(message);
		} else {
			run = {
				kind: "run",
				key: `run-${message.id}`,
				authorId: message.authorId,
				authorName: message.authorName,
				authorImage: message.authorImage,
				isOwn: message.isOwn,
				messages: [message],
			};
			items.push(run);
		}

		prevDate = date;
	}

	return items;
}
