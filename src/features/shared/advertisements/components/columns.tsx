import type { ColumnDef } from "@tanstack/react-table";
import { CheckIcon, EditIcon, TrashIcon, XIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import type { IAdvertisement } from "#/features/shared/advertisements/types";

interface AdvertisementColumnActions {
	onOpenDetails: (advertisement: IAdvertisement) => void;
	onEdit?: (advertisement: IAdvertisement) => void;
	onDelete?: (advertisement: IAdvertisement) => void;
	onTogglePublish?: (advertisement: IAdvertisement) => void;
	isTogglePendingId?: number;
}

export function getAdvertisementColumns({
	onOpenDetails,
	onEdit,
	onDelete,
	onTogglePublish,
	isTogglePendingId,
}: AdvertisementColumnActions): ColumnDef<IAdvertisement>[] {
	const columns: ColumnDef<IAdvertisement>[] = [
		{
			accessorKey: "title",
			header: () => "Title",
			cell: ({ row }) => (
				<button
					type="button"
					onClick={() => onOpenDetails(row.original)}
					className="max-w-xs truncate text-left font-medium hover:underline"
				>
					{row.original.title}
				</button>
			),
		},
		{
			accessorKey: "type",
			header: () => "Type",
			cell: ({ row }) => (
				<Badge variant="outline" className="capitalize">
					{row.original.type}
				</Badge>
			),
		},
		{
			accessorKey: "placement",
			header: () => "Placement",
			cell: ({ row }) => (
				<Badge variant="outline" className="capitalize">
					{row.original.placement}
				</Badge>
			),
		},
		{
			accessorKey: "screen",
			header: () => "Screen",
			cell: ({ row }) =>
				row.original.screen ?? <span className="text-muted-foreground">-</span>,
		},
		{
			accessorKey: "isPublished",
			header: () => "Status",
			cell: ({ row }) => (
				<Badge variant={row.original.isPublished ? "default" : "secondary"}>
					{row.original.isPublished ? "Published" : "Draft"}
				</Badge>
			),
		},
	];

	if (onEdit || onDelete || onTogglePublish) {
		columns.push({
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			cell: ({ row }) => {
				const advertisement = row.original;
				return (
					<div className="flex justify-end gap-1">
						{onTogglePublish && (
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										variant="ghost"
										size="icon-sm"
										aria-label={
											advertisement.isPublished
												? `Unpublish ${advertisement.title}`
												: `Publish ${advertisement.title}`
										}
										onClick={() => onTogglePublish(advertisement)}
										disabled={isTogglePendingId === advertisement.id}
									>
										{advertisement.isPublished ? (
											<XIcon className="size-4" />
										) : (
											<CheckIcon className="size-4 text-success" />
										)}
									</Button>
								</TooltipTrigger>
								<TooltipContent>
									{advertisement.isPublished ? "Unpublish" : "Publish"}
								</TooltipContent>
							</Tooltip>
						)}
						{onEdit && (
							<Button
								variant="ghost"
								size="icon-sm"
								aria-label={`Edit ${advertisement.title}`}
								onClick={() => onEdit(advertisement)}
							>
								<EditIcon className="size-4" />
							</Button>
						)}
						{onDelete && (
							<Button
								variant="ghost"
								size="icon-sm"
								className="text-destructive"
								aria-label={`Delete ${advertisement.title}`}
								onClick={() => onDelete(advertisement)}
							>
								<TrashIcon className="size-4" />
							</Button>
						)}
					</div>
				);
			},
		});
	}

	return columns;
}
