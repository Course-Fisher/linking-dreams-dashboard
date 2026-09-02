import type { ColumnDef } from "@tanstack/react-table";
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
		header: "Action",
		enableSorting: false,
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
		header: "Area",
		enableSorting: false,
		cell: ({ row }) => resourceLabel(row.original.resource),
	},
	{
		accessorKey: "createdAt",
		header: "When",
		enableSorting: false,
		cell: ({ row }) => formatDateTime(row.original.createdAt),
	},
];
