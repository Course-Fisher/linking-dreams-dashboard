"use client";

import { ChevronDownIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { SLOT_BADGE } from "#/features/shared/course-modules/components/module-item";
import {
	MODULE_STATUS_MEDIA,
	MODULE_STATUS_ROW,
} from "#/features/shared/course-modules/components/module-status-badge";
import { useUpdateCourseModule } from "#/features/shared/course-modules/mutations";
import {
	type ICourseModule,
	isSlotType,
	MODULE_STATUSES,
	type ModuleStatus,
	type ModuleType,
} from "#/features/shared/course-modules/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDate } from "#/lib/date";
import { cn } from "#/lib/utils";

export function ModuleViewItem({
	item,
	courseId,
	onSelect,
}: {
	item: ICourseModule;
	courseId: string;
	onSelect: (item: ICourseModule) => void;
}) {
	const statusMutation = useUpdateCourseModule(courseId);
	const canUpdate = useHasPermission("courses", "update");

	return (
		<Item
			variant="outline"
			className={cn(
				"transition-colors duration-200",
				MODULE_STATUS_ROW[item.status] ?? "border-border bg-card",
			)}
		>
			{item.isAdminCreated != null && (
				<ItemMedia
					variant="icon"
					title={
						item.isAdminCreated
							? "Created by an admin"
							: "Created by the instructor"
					}
					aria-label={item.isAdminCreated ? "Admin" : "Instructor"}
					className={cn(
						"size-6 rounded-full border font-semibold text-[11px]",
						MODULE_STATUS_MEDIA[item.status],
					)}
				>
					{item.isAdminCreated ? "A" : "I"}
				</ItemMedia>
			)}

			{isSlotType(item.type) ? (
				<div className="flex min-w-0 flex-1">
					<ItemContent>
						<ItemTitle>
							<span className="truncate">
								{item.order}. {item.title}
							</span>
							<Badge
								variant={
									SLOT_BADGE[item.type as Exclude<ModuleType, "regular">]
										.variant
								}
							>
								{SLOT_BADGE[item.type as Exclude<ModuleType, "regular">].label}
							</Badge>
						</ItemTitle>
						<ItemDescription>
							{item.price != null && `Price: ${item.price}`}
						</ItemDescription>
					</ItemContent>
				</div>
			) : (
				<button
					type="button"
					onClick={() => onSelect(item)}
					className="flex min-w-0 flex-1 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
				>
					<ItemContent>
						<ItemTitle>
							<span className="truncate">
								{item.order}. {item.title}
							</span>
							{!item.liveStartedAt && <Badge variant="warning">No date</Badge>}
						</ItemTitle>
						<ItemDescription>
							{[
								item.liveStartedAt
									? formatDate(item.liveStartedAt)
									: "Not scheduled, students see it without a day",
								item.price != null ? `Price: ${item.price}` : null,
							]
								.filter(Boolean)
								.join(" · ")}
						</ItemDescription>
					</ItemContent>
				</button>
			)}

			<ItemActions>
				{canUpdate && (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button
								type="button"
								variant="outline"
								size="sm"
								className="gap-1 capitalize"
								disabled={statusMutation.isPending}
								aria-label={`Change status of "${item.title}"`}
							>
								{statusMutation.isPending ? <Spinner /> : item.status}
								<ChevronDownIcon className="size-3.5 opacity-60" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuLabel>Set status</DropdownMenuLabel>
							<DropdownMenuRadioGroup
								value={item.status}
								onValueChange={(status) =>
									statusMutation.mutate({
										id: item.id,
										data: { status: status as ModuleStatus },
									})
								}
							>
								{MODULE_STATUSES.map((status) => (
									<DropdownMenuRadioItem
										key={status}
										value={status}
										className="capitalize"
									>
										{status}
									</DropdownMenuRadioItem>
								))}
							</DropdownMenuRadioGroup>
						</DropdownMenuContent>
					</DropdownMenu>
				)}
			</ItemActions>
		</Item>
	);
}
