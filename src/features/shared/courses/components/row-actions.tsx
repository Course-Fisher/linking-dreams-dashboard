"use client";

import { CheckIcon, PencilIcon, Trash2Icon, XIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { cn } from "#/lib/utils";

export function IconAction({
	label,
	tooltip,
	onClick,
	disabled,
	isPending,
	destructive,
	children,
}: {
	label: string;
	tooltip?: string;
	onClick: () => void;
	disabled?: boolean;
	isPending?: boolean;
	destructive?: boolean;
	children: React.ReactNode;
}) {
	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					aria-label={label}
					aria-disabled={disabled || undefined}
					onClick={disabled ? undefined : onClick}
					className={cn(
						"shrink-0",
						destructive && "text-muted-foreground hover:text-destructive",
						disabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
					)}
				>
					{isPending ? <Spinner /> : children}
				</Button>
			</TooltipTrigger>
			<TooltipContent>{tooltip ?? label}</TooltipContent>
		</Tooltip>
	);
}

interface RowActionsProps {
	isPublished: boolean;
	onTogglePublish: () => void;
	isTogglePending?: boolean;
	publishBlockedReason?: string;
	onEdit?: () => void;
	onDelete?: () => void;
	noun: string;
}

export function RowActions({
	isPublished,
	onTogglePublish,
	isTogglePending,
	publishBlockedReason,
	onEdit,
	onDelete,
	noun,
}: RowActionsProps) {
	const canUpdate = useHasPermission("courses", "update");
	const canDelete = useHasPermission("courses", "delete");
	const publishBlocked = !isPublished && !!publishBlockedReason;
	const showEdit = canUpdate && !!onEdit;
	const showDelete = canDelete && !!onDelete;

	if (!canUpdate && !showDelete) return null;

	return (
		<div className="flex shrink-0 items-center gap-0.5">
			{canUpdate && (
				<IconAction
					label={
						publishBlocked
							? publishBlockedReason
							: isPublished
								? `Unpublish ${noun}`
								: `Publish ${noun}`
					}
					tooltip={
						publishBlocked
							? publishBlockedReason
							: isPublished
								? "Unpublish"
								: "Publish"
					}
					onClick={onTogglePublish}
					disabled={publishBlocked || isTogglePending}
					isPending={isTogglePending}
				>
					{isPublished ? <XIcon /> : <CheckIcon className="text-success" />}
				</IconAction>
			)}

			{showEdit && (
				<IconAction label={`Edit ${noun}`} tooltip="Edit" onClick={onEdit}>
					<PencilIcon />
				</IconAction>
			)}

			{showDelete && (
				<IconAction
					label={`Delete ${noun}`}
					tooltip="Delete"
					onClick={onDelete}
					destructive
				>
					<Trash2Icon />
				</IconAction>
			)}
		</div>
	);
}
