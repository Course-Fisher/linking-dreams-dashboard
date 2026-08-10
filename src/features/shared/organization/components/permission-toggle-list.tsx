import {
	ChevronRightIcon,
	GlobeIcon,
	SearchIcon,
	ShieldCheckIcon,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Checkbox } from "#/components/ui/checkbox";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/components/ui/collapsible";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldLabel,
	FieldTitle,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { InputGroup, InputGroupAddon } from "#/components/ui/input-group";
import { Switch } from "#/components/ui/switch";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { cn } from "#/lib/utils";
import { actionsFor as sharedActionsFor } from "../menus";
import {
	enabledCount,
	groupState,
	moduleState,
	type PermissionValue,
	setAction,
	setGroup,
	setModule,
} from "../permission-toggles";

const ACTION_LABELS: Record<string, string> = {
	create: "Create",
	read: "View",
	update: "Edit",
	delete: "Delete",
	manage: "Manage",
};

const label = (resource: string) => resource.replace(/_/g, " ");

export interface PermissionGroup {
	key: string;
	label: string;
	resources: string[];
}

interface PermissionToggleListProps {
	groups: PermissionGroup[];
	value: PermissionValue;
	onChange: (next: PermissionValue) => void;
	resourceActions?: Record<string, string[]>;
	scopeAwareResources?: string[];
	isNarrowed?: boolean;
	showSearch?: boolean;
}

export function PermissionToggleList({
	groups,
	value,
	onChange,
	resourceActions,
	scopeAwareResources,
	isNarrowed,
	showSearch,
}: PermissionToggleListProps) {
	const [search, setSearch] = useState("");

	const actionsFor = (resource: string) =>
		sharedActionsFor(resource, resourceActions);

	const query = search.trim().toLowerCase();
	const visible = groups
		.map((group) => ({
			...group,
			matches: group.resources.filter((resource) =>
				label(resource).toLowerCase().includes(query),
			),
		}))
		.filter((group) => group.matches.length > 0);

	const allResources = groups.flatMap((group) => group.resources);

	if (allResources.length === 0) {
		return (
			<Empty className="rounded-lg border border-dashed py-8">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<ShieldCheckIcon />
					</EmptyMedia>
					<EmptyTitle>No resources</EmptyTitle>
					<EmptyDescription>
						This organization has nothing to grant access to.
					</EmptyDescription>
				</EmptyHeader>
			</Empty>
		);
	}

	const totalOn = enabledCount(value, allResources, resourceActions);
	const withSearch = showSearch ?? allResources.length > 8;

	return (
		<div className="flex flex-col gap-3">
			<div className="flex flex-wrap items-center gap-2">
				{withSearch && (
					<InputGroup className="min-w-48 flex-1">
						<InputGroupAddon>
							<SearchIcon className="size-4" />
						</InputGroupAddon>
						<Input
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="Find a module…"
							aria-label="Find a module"
						/>
					</InputGroup>
				)}
				<span className="text-muted-foreground text-sm">
					{totalOn} of {allResources.length} on
				</span>
			</div>

			{visible.length === 0 ? (
				<p className="rounded-lg border border-dashed py-6 text-center text-muted-foreground text-sm">
					No module matches “{search}”.
				</p>
			) : (
				<div className="divide-y overflow-hidden rounded-lg border">
					{visible.map((group) => {
						const state = groupState(value, group.resources, resourceActions);
						return (
							<div key={group.key}>
								<div className="flex items-center justify-between gap-3 bg-muted/50 px-3 py-2">
									<span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
										{group.label}
									</span>
									<div className="flex items-center gap-2">
										<span className="text-muted-foreground text-xs">
											{enabledCount(value, group.resources, resourceActions)}/
											{group.resources.length}
										</span>
										<Switch
											checked={state !== "off"}
											aria-label={`Turn on every module in ${group.label}`}
											onCheckedChange={(on) =>
												onChange(
													setGroup(value, group.resources, on, resourceActions),
												)
											}
										/>
									</div>
								</div>

								{group.matches.map((resource) => (
									<ModuleRow
										key={resource}
										resource={resource}
										actions={actionsFor(resource)}
										value={value}
										onChange={onChange}
										isPlatformWide={
											!!isNarrowed && !scopeAwareResources?.includes(resource)
										}
									/>
								))}
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}

function ModuleRow({
	resource,
	actions,
	value,
	onChange,
	isPlatformWide,
}: {
	resource: string;
	actions: readonly string[];
	value: PermissionValue;
	onChange: (next: PermissionValue) => void;
	isPlatformWide: boolean;
}) {
	const state = moduleState(value, resource, actions);
	const [open, setOpen] = useState(state === "partial");
	const granted = actions.filter((action) =>
		(value[resource] ?? []).includes(action),
	);

	return (
		<Collapsible open={open} onOpenChange={setOpen}>
			<Field
				orientation="horizontal"
				className="px-3 py-2.5 transition-colors hover:bg-muted/40"
			>
				<FieldContent>
					<FieldTitle className="flex items-center gap-1.5 capitalize">
						<span className="truncate">{label(resource)}</span>
						{isPlatformWide && <PlatformWideHint />}
					</FieldTitle>
					{state === "partial" && !open && (
						<FieldDescription>
							{granted.map((a) => ACTION_LABELS[a] ?? a).join(", ")}
						</FieldDescription>
					)}
				</FieldContent>

				{state === "partial" && (
					<Badge variant="neutral" className="shrink-0">
						Limited
					</Badge>
				)}

				{actions.length > 1 && (
					<CollapsibleTrigger
						className={cn(
							"flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-muted-foreground text-xs",
							"transition-colors hover:bg-muted hover:text-foreground",
						)}
					>
						<ChevronRightIcon
							className={cn(
								"size-3.5 transition-transform",
								open && "rotate-90",
							)}
						/>
						Customise
					</CollapsibleTrigger>
				)}

				<Switch
					checked={state !== "off"}
					aria-label={`Turn on ${label(resource)}`}
					onCheckedChange={(on) =>
						onChange(setModule(value, resource, actions, on))
					}
				/>
			</Field>

			<CollapsibleContent>
				<div className="flex flex-wrap gap-x-5 gap-y-2 border-t bg-muted/20 px-3 py-2.5">
					{actions.map((action) => {
						const id = `${resource}-${action}`;
						return (
							<Field key={action} orientation="horizontal" className="w-auto">
								<Checkbox
									id={id}
									checked={(value[resource] ?? []).includes(action)}
									aria-label={`${action} ${resource}`}
									onCheckedChange={(checked) =>
										onChange(
											setAction(value, resource, action, checked === true),
										)
									}
								/>
								<FieldLabel htmlFor={id} className="font-normal">
									{ACTION_LABELS[action] ?? action}
								</FieldLabel>
							</Field>
						);
					})}
				</div>
			</CollapsibleContent>
		</Collapsible>
	);
}

function PlatformWideHint() {
	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<GlobeIcon
					className="size-3.5 shrink-0 text-muted-foreground"
					aria-label="Platform-wide"
				/>
			</TooltipTrigger>
			<TooltipContent>
				Not course-specific, granting this reaches the whole platform, not just
				the courses selected earlier.
			</TooltipContent>
		</Tooltip>
	);
}
