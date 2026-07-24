import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import { ACTION_VARIANT } from "#/features/admin/activity/constants";
import type { IActivityLog } from "#/features/admin/activity/types";
import { formatDateTime } from "#/lib/date";

function resourceLabel(resource: string): string {
	if (resource === "ac") return "Access control";
	return resource.charAt(0).toUpperCase() + resource.slice(1);
}

export const activityColumns: ColumnDef<IActivityLog>[] = [
	{
		id: "member",
		header: "Member",
		enableSorting: false,
		cell: ({ row }) => (
			<div className="flex flex-col">
				<span className="font-medium">
					{row.original.actorName ?? "Deleted user"}
				</span>
				<span className="text-xs text-muted-foreground">
					{row.original.actorEmail ?? "-"}
				</span>
			</div>
		),
	},
	{
		accessorKey: "action",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Action" />
		),
		cell: ({ row }) => (
			<Badge
				variant={ACTION_VARIANT[row.original.action] ?? "neutral"}
				className="capitalize"
			>
				{row.original.action}
			</Badge>
		),
	},
	{
		accessorKey: "resource",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Area" />
		),
		cell: ({ row }) => resourceLabel(row.original.resource),
	},
	{
		id: "record",
		header: "Record",
		enableSorting: false,
		cell: ({ row }) => (
			<span className="text-muted-foreground tabular-nums">
				{row.original.entityId ?? "-"}
			</span>
		),
	},
	{
		accessorKey: "createdAt",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="When" />
		),
		cell: ({ row }) => formatDateTime(row.original.createdAt),
	},
];
