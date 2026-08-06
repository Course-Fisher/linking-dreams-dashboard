import { ShieldCheckIcon } from "lucide-react";
import { Checkbox } from "#/components/ui/checkbox";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { cn } from "#/lib/utils";
import { actionColumns, actionsFor as sharedActionsFor } from "../menus";

const PERMISSION_GRID = "grid items-center gap-x-2";
const gridStyle = (columnCount: number) => ({
	gridTemplateColumns: `minmax(6rem,1fr) repeat(${columnCount}, 3.75rem)`,
});

interface PermissionMatrixProps {
	resources: string[];
	value: Record<string, string[]>;
	onChange: (next: Record<string, string[]>) => void;
	resourceActions?: Record<string, string[]>;
	renderScope?: (resource: string) => React.ReactNode;
}

export function PermissionMatrix({
	resources,
	value,
	onChange,
	resourceActions,
	renderScope,
}: PermissionMatrixProps) {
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

	const supporting = (action: string) =>
		resources.filter((r) => actionsFor(r).includes(action));
	const columnState = (action: string) => {
		const applicable = supporting(action);
		return triState(
			applicable.filter((r) => (value[r] ?? []).includes(action)).length,
			applicable.length,
		);
	};
	const toggleColumn = (action: string, checked: boolean) => {
		const next = { ...value };
		for (const r of supporting(action)) {
			const current = next[r] ?? [];
			next[r] = checked
				? Array.from(new Set([...current, action]))
				: current.filter((a) => a !== action);
		}
		onChange(next);
	};

	const allState = () =>
		triState(
			resources.reduce((sum, r) => sum + selectedCount(r), 0),
			resources.reduce((sum, r) => sum + actionsFor(r).length, 0),
		);
	const toggleAll = (checked: boolean) =>
		onChange({
			...value,
			...Object.fromEntries(
				resources.map((r) => [r, checked ? [...actionsFor(r)] : []]),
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
						Nothing in this group to grant access to.
					</EmptyDescription>
				</EmptyHeader>
			</Empty>
		);
	}

	return (
		<div className="overflow-hidden rounded-lg border">
			<div
				className={cn(PERMISSION_GRID, "border-b bg-muted/40 px-3 py-2")}
				style={gridStyle(columns.length)}
			>
				<span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
					<Checkbox
						checked={allState()}
						aria-label="Select all permissions in this group"
						onCheckedChange={(v) => toggleAll(v === true)}
					/>
					Resource
				</span>
				{columns.map((action) => (
					<div
						key={action}
						className="flex flex-col items-center gap-1.5 justify-self-center"
					>
						<span className="text-xs capitalize text-muted-foreground">
							{action}
						</span>
						<Checkbox
							checked={columnState(action)}
							aria-label={`Select ${action} for every resource in this group`}
							onCheckedChange={(v) => toggleColumn(action, v === true)}
						/>
					</div>
				))}
			</div>

			<div className="divide-y">
				{resources.map((resource, index) => {
					const current = value[resource] ?? [];
					const scopeNode = renderScope?.(resource);
					return (
						<div
							key={resource}
							className="fade-in slide-in-from-bottom-1 animate-in"
							style={{ animationDelay: `${index * 40}ms` }}
						>
							<div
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
									{resource.replace(/_/g, " ")}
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
							{scopeNode && (
								<div className="border-t bg-muted/20 px-3 py-3">
									{scopeNode}
								</div>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
}
