"use client";

import { CheckIcon, PencilIcon, Trash2Icon, XIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { cn } from "#/lib/utils";

function IconAction({
	label,
	onClick,
	disabled,
	isPending,
	destructive,
	children,
}: {
	label: string;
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
			<TooltipContent>{label}</TooltipContent>
		</Tooltip>
	);
}

interface RowActionsProps {
	isPublished: boolean;
	onTogglePublish: () => void;
	isTogglePending?: boolean;
	publishBlockedReason?: string;
	onEdit: () => void;
	onDelete: () => void;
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
	const publishBlocked = !isPublished && !!publishBlockedReason;

	return (
		<div className="flex shrink-0 items-center gap-0.5">
			<IconAction
				label={
					publishBlocked
						? publishBlockedReason
						: isPublished
							? `Unpublish ${noun}`
							: `Publish ${noun}`
				}
				onClick={onTogglePublish}
				disabled={publishBlocked || isTogglePending}
				isPending={isTogglePending}
			>
				{isPublished ? (
					<XIcon />
				) : (
					<CheckIcon className="text-emerald-600 dark:text-emerald-500" />
				)}
			</IconAction>

			<IconAction label={`Edit ${noun}`} onClick={onEdit}>
				<PencilIcon />
			</IconAction>

			<IconAction label={`Delete ${noun}`} onClick={onDelete} destructive>
				<Trash2Icon />
			</IconAction>
		</div>
	);
}
