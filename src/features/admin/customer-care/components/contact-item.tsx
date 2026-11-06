import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	ClockIcon,
	GripVerticalIcon,
	PencilIcon,
	Trash2Icon,
} from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { channelLabel } from "#/features/admin/customer-care/constants";
import type { ICustomerCareContact } from "#/features/admin/customer-care/types";
import { cn } from "#/lib/utils";

interface ContactItemProps {
	contact: ICustomerCareContact;
	draggable: boolean;
	onEdit?: (contact: ICustomerCareContact) => void;
	onDelete?: (contact: ICustomerCareContact) => void;
}

export function ContactItem({
	contact,
	draggable,
	onEdit,
	onDelete,
}: ContactItemProps) {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: String(contact.id), disabled: !draggable });

	return (
		<Item
			ref={setNodeRef}
			style={{
				transform: CSS.Transform.toString(transform),
				transition,
				...(isDragging ? { opacity: 0.6 } : {}),
			}}
			variant="outline"
			className={cn("bg-card", !contact.isActive && "opacity-70")}
		>
			{draggable && (
				<ItemMedia
					variant="icon"
					title={`Drag to reorder "${contact.label}"`}
					aria-label={`Drag to reorder contact "${contact.label}"`}
					className="cursor-grab touch-none active:cursor-grabbing"
					{...attributes}
					{...listeners}
				>
					<GripVerticalIcon />
				</ItemMedia>
			)}
			<ItemContent className="min-w-0">
				<ItemTitle>
					<span className="truncate">{contact.label}</span>
					<Badge variant="secondary">{channelLabel(contact.channel)}</Badge>
					{!contact.isActive && <Badge variant="outline">Inactive</Badge>}
				</ItemTitle>
				<ItemDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
					<span className="break-all">{contact.value}</span>
					{contact.availableHours && (
						<span className="flex items-center gap-1">
							<ClockIcon className="size-3.5" />
							{contact.availableHours}
						</span>
					)}
				</ItemDescription>
			</ItemContent>
			{(onEdit || onDelete) && (
				<ItemActions>
					{onEdit && (
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label={`Edit ${contact.label}`}
							onClick={() => onEdit(contact)}
						>
							<PencilIcon className="size-4" />
						</Button>
					)}
					{onDelete && (
						<Button
							variant="ghost"
							size="icon-sm"
							className="text-destructive"
							aria-label={`Delete ${contact.label}`}
							onClick={() => onDelete(contact)}
						>
							<Trash2Icon className="size-4" />
						</Button>
					)}
				</ItemActions>
			)}
		</Item>
	);
}
