import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "#/components/ui/skeleton";
import { formatDateTime } from "#/lib/date";
import { getAccountSessionsOptions } from "../queries";
import type { AccountAudience } from "../types";

export function ActiveSessions({
	audience,
	userId,
}: {
	audience: AccountAudience;
	userId: string;
}) {
	const { data: sessions, isLoading } = useQuery(
		getAccountSessionsOptions(audience, userId),
	);

	if (isLoading) return <Skeleton className="h-16 w-full" />;
	if (!sessions?.length) {
		return (
			<p className="text-sm text-muted-foreground">
				No active sessions, they're already signed out everywhere.
			</p>
		);
	}

	return (
		<div className="flex flex-col gap-2 rounded-md border p-3 text-sm">
			<p className="font-medium">
				{sessions.length} active{" "}
				{sessions.length === 1 ? "session" : "sessions"}
			</p>
			<ul className="flex flex-col gap-1 text-muted-foreground">
				{sessions.slice(0, 4).map((session) => (
					<li key={session.id} className="flex justify-between gap-3">
						<span className="truncate">
							{session.ipAddress || "Unknown IP"}
						</span>
						<span className="shrink-0">
							{formatDateTime(session.createdAt)}
						</span>
					</li>
				))}
			</ul>
			{sessions.length > 4 && (
				<p className="text-xs text-muted-foreground">
					and {sessions.length - 4} more
				</p>
			)}
		</div>
	);
}
