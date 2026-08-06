import { GlobeIcon, ShieldCheckIcon } from "lucide-react";
import { Checkbox } from "#/components/ui/checkbox";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { cn } from "#/lib/utils";
import { actionColumns, actionsFor as sharedActionsFor } from "../menus";

const PERMISSION_GRID = "grid items-center gap-x-2";
const gridStyle = (columnCount: number) => ({
	gridTemplateColumns: `minmax(9rem,1fr) repeat(${columnCount}, 3.75rem)`,
});

const ACTION_LABELS: Record<string, string> = {
	create: "Create",
	read: "View",
	update: "Edit",
	delete: "Delete",
	manage: "Manage",
};

export interface PermissionGroup {
	key: string;
	label: string;
	resources: string[];
}

interface PermissionMatrixProps {
	groups: PermissionGroup[];
	value: Record<string, string[]>;
	onChange: (next: Record<string, string[]>) => void;
	resourceActions?: Record<string, string[]>;
	scopeAwareResources?: string[];
	isNarrowed?: boolean;
}

export function PermissionMatrix({
	groups,
	value,
	onChange,
	resourceActions,
	scopeAwareResources,
	isNarrowed,
}: PermissionMatrixProps) {
	const populated = groups.filter((group) => group.resources.length > 0);
	const resources = populated.flatMap((group) => group.resources);

	const actionsFor = (resource: string) =>
		sharedActionsFor(resource, resourceActions);
	const columns = actionColumns(resources, resourceActions);

	const triState = (selected: number, total: number) =>
		selected === 0
			? false
			: selected === total
				? true
				: ("indeterminate" as const);

	const toggleCell = (resource: string, action: string, checked: boolean) => {
		const current = value[resource] ?? [];
		onChange({
			...value,
			[resource]: checked
				? [...current, action]
				: current.filter((a) => a !== action),
		});
	};

	const selectedCount = (resource: string) =>
		actionsFor(resource).filter((a) => (value[resource] ?? []).includes(a))
			.length;

	const rowState = (resource: string) =>
		triState(selectedCount(resource), actionsFor(resource).length);
	const toggleRow = (resource: string, checked: boolean) =>
		onChange({
			...value,
			[resource]: checked ? [...actionsFor(resource)] : [],
		});

	const supporting = (action: string, within: string[]) =>
		within.filter((r) => actionsFor(r).includes(action));
	const columnState = (action: string) => {
		const applicable = supporting(action, resources);
		return triState(
			applicable.filter((r) => (value[r] ?? []).includes(action)).length,
			applicable.length,
		);
	};
	const toggleColumn = (action: string, checked: boolean) => {
		const next = { ...value };
		for (const r of supporting(action, resources)) {
			const current = next[r] ?? [];
			next[r] = checked
				? Array.from(new Set([...current, action]))
				: current.filter((a) => a !== action);
		}
		onChange(next);
	};

	const stateOver = (within: string[]) =>
		triState(
			within.reduce((sum, r) => sum + selectedCount(r), 0),
			within.reduce((sum, r) => sum + actionsFor(r).length, 0),
		);
	const toggleOver = (within: string[], checked: boolean) =>
		onChange({
			...value,
			...Object.fromEntries(
				within.map((r) => [r, checked ? [...actionsFor(r)] : []]),
			),
		});

	if (resources.length === 0) {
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

	return (
		<div className="overflow-hidden rounded-lg border">
			<div
				className={cn(
					PERMISSION_GRID,
					"sticky top-0 z-10 border-b bg-muted px-3 py-2",
				)}
				style={gridStyle(columns.length)}
			>
				<span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
					<Checkbox
						checked={stateOver(resources)}
						aria-label="Select every permission"
						onCheckedChange={(v) => toggleOver(resources, v === true)}
					/>
					Module
				</span>
				{columns.map((action) => (
					<div
						key={action}
						className="flex flex-col items-center gap-1.5 justify-self-center"
					>
						<span className="text-xs text-muted-foreground">
							{ACTION_LABELS[action] ?? action}
						</span>
						<Checkbox
							checked={columnState(action)}
							aria-label={`Select ${action} for every module`}
							onCheckedChange={(v) => toggleColumn(action, v === true)}
						/>
					</div>
				))}
			</div>

			<div className="divide-y">
				{populated.map((group) => (
					<div key={group.key}>
						<div
							className={cn(
								PERMISSION_GRID,
								"border-b bg-muted/40 px-3 py-1.5",
							)}
							style={gridStyle(columns.length)}
						>
							<span className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
								<Checkbox
									checked={stateOver(group.resources)}
									aria-label={`Select every permission in ${group.label}`}
									onCheckedChange={(v) =>
										toggleOver(group.resources, v === true)
									}
								/>
								{group.label}
							</span>
						</div>

						{group.resources.map((resource) => {
							const current = value[resource] ?? [];
							const isPlatformWide =
								isNarrowed && !scopeAwareResources?.includes(resource);
							return (
								<div
									key={resource}
									className={cn(
										PERMISSION_GRID,
										"px-3 py-2.5 transition-colors hover:bg-muted/40",
									)}
									style={gridStyle(columns.length)}
								>
									<span className="flex items-center gap-2 text-sm font-medium capitalize">
										<Checkbox
											checked={rowState(resource)}
											aria-label={`Select all ${resource} permissions`}
											onCheckedChange={(v) => toggleRow(resource, v === true)}
										/>
										<span className="truncate">
											{resource.replace(/_/g, " ")}
										</span>
										{isPlatformWide && <PlatformWideHint />}
									</span>
									{columns.map((action) => (
										<div key={action} className="justify-self-center">
											{actionsFor(resource).includes(action) ? (
												<Checkbox
													checked={current.includes(action)}
													aria-label={`${action} ${resource}`}
													onCheckedChange={(checked) =>
														toggleCell(resource, action, checked === true)
													}
												/>
											) : null}
										</div>
									))}
								</div>
							);
						})}
					</div>
				))}
			</div>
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
				the courses selected above.
			</TooltipContent>
		</Tooltip>
	);
}
