import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { CalendarDaysIcon, RadioIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import { getInstructorTeachingTodayOptions } from "../queries";
import type { IInstructorClass } from "../types";
import { ClassCard } from "./class-card";

function Group({
	title,
	icon,
	items,
	emphasis,
}: {
	title: string;
	icon: React.ReactNode;
	items: IInstructorClass[];
	emphasis?: boolean;
}) {
	if (items.length === 0) return null;

	return (
		<div className="flex flex-col gap-2">
			<h3 className="inline-flex items-center gap-1.5 font-medium text-muted-foreground text-xs uppercase tracking-wide">
				{icon}
				{title}
			</h3>
			<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
				{items.map((item) => (
					<ClassCard key={item.id} item={item} emphasis={emphasis} />
				))}
			</div>
		</div>
	);
}

export function TeachingNow() {
	const { data, isLoading } = useQuery(getInstructorTeachingTodayOptions());

	if (isLoading) {
		return (
			<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
				<Skeleton className="h-36" />
				<Skeleton className="h-36" />
				<Skeleton className="h-36" />
			</div>
		);
	}

	const live = data?.live ?? [];
	const today = data?.today ?? [];
	const upcoming = data?.upcoming ?? [];
	const isEmpty =
		live.length === 0 && today.length === 0 && upcoming.length === 0;

	if (isEmpty) {
		return (
			<div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center">
				<p className="text-muted-foreground text-sm">
					No classes scheduled in the next week.
				</p>
				<Button asChild size="sm" variant="outline">
					<Link to="/instructor/classes">Go to classes</Link>
				</Button>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-5">
			<Group
				title="Live now"
				icon={<RadioIcon className="size-3.5 animate-pulse text-primary" />}
				items={live}
				emphasis
			/>
			<Group
				title="Rest of today"
				icon={<CalendarDaysIcon className="size-3.5" />}
				items={today}
			/>
			<Group
				title="Coming up"
				icon={<CalendarDaysIcon className="size-3.5" />}
				items={upcoming}
			/>
		</div>
	);
}
