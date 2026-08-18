import {
	GlobeIcon,
	PanelLeftIcon,
	SearchIcon,
	ShieldCheckIcon,
} from "lucide-react";
import { useState } from "react";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { Input } from "#/components/ui/input";
import { InputGroup, InputGroupAddon } from "#/components/ui/input-group";
import { Switch } from "#/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group";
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
	missingNavAction,
	moduleState,
	navActionFor,
	type PermissionValue,
	setAction,
	setActions,
	setGroup,
	setModule,
} from "../permission-toggles";

const ACTION_LABELS: Record<string, string> = {
	create: "Create",
	read: "View",
	update: "Edit",
	delete: "Delete",
	manage: "Manage",
	manage_account: "Account",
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
	const granted = actions.filter((action) =>
		(value[resource] ?? []).includes(action),
	);
	const state = moduleState(value, resource, actions);
	const navAction = navActionFor(resource);
	const missingNav = missingNavAction(value, resource);

	return (
		<div className="flex flex-col gap-1.5 px-3 py-2.5 transition-colors hover:bg-muted/40">
			<div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
				<span className="flex min-w-0 items-center gap-1.5 font-medium text-sm capitalize">
					<span className="truncate">{label(resource)}</span>
					{isPlatformWide && <PlatformWideHint />}
				</span>

				<div className="flex items-center gap-2">
					<ToggleGroup
						type="multiple"
						variant="outline"
						value={granted}
						onValueChange={(next) =>
							onChange(setActions(value, resource, next))
						}
						aria-label={`What this role can do with ${label(resource)}`}
					>
						{actions.map((action) => (
							<ToggleGroupItem
								key={action}
								value={action}
								aria-label={`${ACTION_LABELS[action] ?? action} ${label(resource)}`}
								className={cn(
									"gap-1 px-2.5",
									"aria-pressed:border-primary/40 aria-pressed:bg-primary/10 aria-pressed:text-foreground",
									"data-[state=on]:border-primary/40 data-[state=on]:bg-primary/10 data-[state=on]:text-foreground",
								)}
							>
								{ACTION_LABELS[action] ?? action}
								{action === navAction && (
									<PanelLeftIcon className="size-3 text-muted-foreground" />
								)}
							</ToggleGroupItem>
						))}
					</ToggleGroup>

					<Switch
						checked={state !== "off"}
						aria-label={`Turn on every action for ${label(resource)}`}
						onCheckedChange={(on) =>
							onChange(setModule(value, resource, actions, on))
						}
					/>
				</div>
			</div>

			{missingNav && (
				<button
					type="button"
					onClick={() => onChange(setAction(value, resource, missingNav, true))}
					className="flex w-fit items-center gap-1.5 text-muted-foreground text-xs transition-colors hover:text-foreground"
				>
					<PanelLeftIcon className="size-3.5 shrink-0" />
					<span>
						Granted, but no sidebar link, needs{" "}
						<span className="font-medium">
							{ACTION_LABELS[missingNav] ?? missingNav}
						</span>
						. Add it
					</span>
				</button>
			)}
		</div>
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
