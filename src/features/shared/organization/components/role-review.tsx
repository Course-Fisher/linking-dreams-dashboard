import { Badge } from "#/components/ui/badge";
import { actionsFor as sharedActionsFor } from "../menus";
import type { PermissionValue } from "../permission-toggles";
import { summariseScope } from "../scope-cascade";
import type { IRoleScope } from "../types";
import { SidebarPreview } from "./sidebar-preview";

const ACTION_LABELS: Record<string, string> = {
	create: "Create",
	read: "View",
	update: "Edit",
	delete: "Delete",
	manage: "Manage",
};

export function RoleReview({
	name,
	permission,
	scope,
	restricted,
	resourceActions,
}: {
	name: string;
	permission: PermissionValue;
	scope: IRoleScope;
	restricted: boolean;
	resourceActions?: Record<string, string[]>;
}) {
	const granted = Object.entries(permission)
		.map(([resource, actions]) => ({
			resource,
			actions: sharedActionsFor(resource, resourceActions).filter((action) =>
				actions.includes(action),
			),
		}))
		.filter((entry) => entry.actions.length > 0)
		.sort((a, b) => a.resource.localeCompare(b.resource));

	const scopeSummary = restricted ? summariseScope(scope) : null;

	return (
		<div className="flex flex-col gap-5">
			<Row label="Role name">
				<span className="font-medium text-sm">{name || "-"}</span>
			</Row>

			<Row label="Course access">
				{scopeSummary ? (
					<div className="flex flex-col gap-1">
						<span className="font-medium text-sm">{scopeSummary}</span>
						<span className="text-muted-foreground text-xs">
							Enrolments, transactions, learners and revenue all follow this.
						</span>
					</div>
				) : (
					<span className="text-muted-foreground text-sm">
						All courses, not narrowed to any category, instructor or course.
					</span>
				)}
			</Row>

			<Row label={`Modules (${granted.length})`}>
				{granted.length === 0 ? (
					<span className="text-muted-foreground text-sm">
						Nothing granted, this role can't do anything yet.
					</span>
				) : (
					<div className="flex flex-col gap-2">
						{granted.map((entry) => (
							<div
								key={entry.resource}
								className="flex flex-wrap items-center gap-2"
							>
								<span className="min-w-32 font-medium text-sm capitalize">
									{entry.resource.replace(/_/g, " ")}
								</span>
								<div className="flex flex-wrap gap-1">
									{entry.actions.map((action) => (
										<Badge key={action} variant="secondary">
											{ACTION_LABELS[action] ?? action}
										</Badge>
									))}
								</div>
							</div>
						))}
					</div>
				)}
			</Row>

			<SidebarPreview permission={permission} />
		</div>
	);
}

function Row({
	label,
	children,
}: {
	label: string;
	children: React.ReactNode;
}) {
	return (
		<div className="flex flex-col gap-1.5">
			<span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
				{label}
			</span>
			{children}
		</div>
	);
}
