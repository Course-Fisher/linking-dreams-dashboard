import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { Badge } from "#/components/ui/badge";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/components/ui/item";
import { ACTION_VARIANT } from "#/features/admin/activity/constants";
import type { IActivityLog } from "#/features/admin/activity/types";
import { formatDateTime } from "#/lib/date";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
	return (
		<Item variant="muted" size="sm">
			<ItemContent>
				<ItemDescription>{label}</ItemDescription>
				<ItemTitle className="font-normal">{value}</ItemTitle>
			</ItemContent>
		</Item>
	);
}

function renderValue(value: unknown) {
	if (value === undefined) {
		return <span className="italic text-muted-foreground">-</span>;
	}
	if (value === null) {
		return <span className="italic text-muted-foreground">empty</span>;
	}
	if (typeof value === "object") {
		return <span className="font-mono">{JSON.stringify(value)}</span>;
	}
	return <span className="break-all font-mono">{String(value)}</span>;
}

export function ActivityDetailDialog({
	entry,
	isOpen,
	onOpenChange,
}: {
	entry: IActivityLog;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const body = (entry.metadata?.body ?? null) as Record<string, unknown> | null;
	const hasDiff = (entry.changedFields?.length ?? 0) > 0;

	return (
		<ViewDialog
			title="Activity detail"
			description={formatDateTime(entry.createdAt)}
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<ItemGroup className="gap-2">
				<Row
					label="Member"
					value={
						<span>
							{entry.actorName ?? "Deleted user"}
							{entry.actorEmail ? ` · ${entry.actorEmail}` : ""}
						</span>
					}
				/>
				{entry.actorRole && (
					<Row label="Role at the time" value={entry.actorRole} />
				)}
				<Row
					label="Action"
					value={
						<Badge
							variant={ACTION_VARIANT[entry.action] ?? "neutral"}
							className="capitalize"
						>
							{entry.action}
						</Badge>
					}
				/>
				<Row label="Area" value={entry.resource} />
				{entry.isSecurityEvent && (
					<Row
						label="Classification"
						value={<Badge variant="destructive">Security event</Badge>}
					/>
				)}
				{entry.entityId && <Row label="Record id" value={entry.entityId} />}
				<Row
					label="Request"
					value={
						<span className="font-mono text-xs">
							{entry.method} {entry.path}
							{entry.statusCode ? ` → ${entry.statusCode}` : ""}
						</span>
					}
				/>
				{entry.ipAddress && <Row label="IP address" value={entry.ipAddress} />}
				{entry.userAgent && (
					<Row
						label="Device"
						value={<span className="break-all">{entry.userAgent}</span>}
					/>
				)}
			</ItemGroup>

			{hasDiff && (
				<div className="mt-4 flex flex-col gap-2">
					<p className="font-heading text-sm font-bold tracking-tight">
						What changed
					</p>
					<div className="overflow-x-auto rounded-md border">
						<table className="w-full text-xs">
							<thead className="bg-muted/40 text-left text-muted-foreground">
								<tr>
									<th className="px-3 py-2 font-medium">Field</th>
									<th className="px-3 py-2 font-medium">Before</th>
									<th className="px-3 py-2 font-medium">After</th>
								</tr>
							</thead>
							<tbody className="divide-y">
								{entry.changedFields?.map((field) => (
									<tr key={field}>
										<td className="px-3 py-2 font-medium">{field}</td>
										<td className="px-3 py-2 text-muted-foreground">
											{renderValue(entry.before?.[field])}
										</td>
										<td className="px-3 py-2">
											{renderValue(entry.after?.[field])}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}

			{!hasDiff && body && Object.keys(body).length > 0 && (
				<div className="mt-4 flex flex-col gap-2">
					<p className="font-heading text-sm font-bold tracking-tight">
						Submitted values
					</p>
					<pre className="overflow-x-auto rounded-md border bg-muted/30 p-3 text-xs">
						{JSON.stringify(body, null, 2)}
					</pre>
				</div>
			)}
		</ViewDialog>
	);
}
