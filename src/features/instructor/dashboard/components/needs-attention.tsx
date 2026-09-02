import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
	CheckCircle2Icon,
	ClipboardCheckIcon,
	LinkIcon,
	MessageCircleQuestionIcon,
	PencilRulerIcon,
	ReceiptTextIcon,
} from "lucide-react";
import { Skeleton } from "#/components/ui/skeleton";
import { formatNumber } from "#/lib/format";
import { getInstructorActionItemsOptions } from "../queries";
import type { IInstructorActionItems } from "../types";

type Item = {
	key: keyof IInstructorActionItems;
	label: string;
	icon: typeof ClipboardCheckIcon;
	link: { to: string; search?: Record<string, string> };
};

const ITEMS: Item[] = [
	{
		key: "ungradedSubmissions",
		label: "assignments to grade",
		icon: ClipboardCheckIcon,
		link: { to: "/instructor/classes", search: { status: "completed" } },
	},
	{
		key: "openQueries",
		label: "unanswered student queries",
		icon: MessageCircleQuestionIcon,
		link: { to: "/instructor/classes" },
	},
	{
		key: "classesMissingLink",
		label: "published classes with no join link",
		icon: LinkIcon,
		link: { to: "/instructor/classes", search: { status: "scheduled" } },
	},
	{
		key: "pendingTransactions",
		label: "payments awaiting review",
		icon: ReceiptTextIcon,
		link: { to: "/instructor/finance" },
	},
	{
		key: "unpublishedCourses",
		label: "courses still in draft",
		icon: PencilRulerIcon,
		link: { to: "/instructor/courses" },
	},
];

export function NeedsAttention() {
	const { data, isLoading } = useQuery(getInstructorActionItemsOptions());

	if (isLoading) {
		return (
			<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
				<Skeleton className="h-16" />
				<Skeleton className="h-16" />
				<Skeleton className="h-16" />
			</div>
		);
	}

	const pending = ITEMS.filter((item) => (data?.[item.key] ?? 0) > 0);

	if (pending.length === 0) {
		return (
			<div className="inline-flex items-center gap-2 rounded-lg border border-dashed px-4 py-3 text-muted-foreground text-sm">
				<CheckCircle2Icon className="size-4 text-success-soft-foreground" />
				Nothing waiting on you right now.
			</div>
		);
	}

	return (
		<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
			{pending.map((item) => {
				const Icon = item.icon;
				const count = data?.[item.key] ?? 0;
				return (
					<Link
						key={item.key}
						to={item.link.to as never}
						search={item.link.search as never}
						className="flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors hover:border-foreground/20 hover:bg-accent/40"
					>
						<span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-warning-soft text-warning-soft-foreground">
							<Icon className="size-4" />
						</span>
						<span className="min-w-0">
							<span className="block font-semibold text-lg leading-none">
								{formatNumber(count)}
							</span>
							<span className="block truncate text-muted-foreground text-xs">
								{item.label}
							</span>
						</span>
					</Link>
				);
			})}
		</div>
	);
}
