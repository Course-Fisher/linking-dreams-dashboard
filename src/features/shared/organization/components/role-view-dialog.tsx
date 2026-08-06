import { ShieldCheckIcon } from "lucide-react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { Badge } from "#/components/ui/badge";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { actionsFor } from "../menus";
import type { IOrganizationRole, IRoleScope } from "../types";

interface RoleViewDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	role: IOrganizationRole;
}

export function RoleViewDialog({
	isOpen,
	onOpenChange,
	role,
}: RoleViewDialogProps) {
	const granted = Object.entries(role.permission ?? {})
		.map(([resource, actions]) => ({
			resource,
			actions: actionsFor(resource).filter((action) =>
				actions.includes(action),
			),
		}))
		.filter((entry) => entry.actions.length > 0)
		.sort((a, b) => a.resource.localeCompare(b.resource));

	const total = granted.reduce((sum, entry) => sum + entry.actions.length, 0);

	const scopeSummary = summariseScope(role.scope);

	return (
		<ViewDialog
			title={role.role}
			description={`${total} permission${total === 1 ? "" : "s"} across ${
				granted.length
			} module${granted.length === 1 ? "" : "s"}`}
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			{granted.length === 0 ? (
				<Empty className="rounded-lg border border-dashed py-8">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<ShieldCheckIcon />
						</EmptyMedia>
						<EmptyTitle>No permissions</EmptyTitle>
						<EmptyDescription>
							This role grants nothing yet. Edit it to add permissions.
						</EmptyDescription>
					</EmptyHeader>
				</Empty>
			) : (
				<div className="flex flex-col gap-4">
					<div className="overflow-hidden rounded-lg border">
						<div className="divide-y">
							{granted.map((entry) => (
								<div
									key={entry.resource}
									className="flex items-center justify-between gap-4 px-3 py-2.5"
								>
									<span className="text-sm font-medium capitalize">
										{entry.resource.replace(/_/g, " ")}
									</span>
									<div className="flex flex-wrap justify-end gap-1">
										{entry.actions.map((action) => (
											<Badge
												key={action}
												variant="secondary"
												className="capitalize"
											>
												{action}
											</Badge>
										))}
									</div>
								</div>
							))}
						</div>
					</div>

					<div className="flex flex-col gap-2">
						<p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
							Course access
						</p>
						{scopeSummary ? (
							<>
								<p className="text-sm font-medium">{scopeSummary}</p>
								<p className="text-sm text-muted-foreground">
									Enrolments, transactions, learners and revenue are limited to
									these courses. Modules that aren't course-specific stay
									platform-wide.
								</p>
							</>
						) : (
							<p className="text-sm text-muted-foreground">
								All courses, this role isn't narrowed to any category,
								instructor or course.
							</p>
						)}
					</div>
				</div>
			)}
		</ViewDialog>
	);
}

function summariseScope(scope: IRoleScope | null | undefined): string | null {
	if (!scope) return null;

	const levels: string[] = [];
	if (scope.categoryIds.length > 0) {
		levels.push(
			`${scope.categoryIds.length} categor${
				scope.categoryIds.length === 1 ? "y" : "ies"
			}`,
		);
	}
	if (scope.instructorIds.length > 0) {
		levels.push(
			`${scope.instructorIds.length} instructor${
				scope.instructorIds.length === 1 ? "" : "s"
			}`,
		);
	}
	levels.push(
		scope.courseIds.length > 0
			? `${scope.courseIds.length} course${
					scope.courseIds.length === 1 ? "" : "s"
				}`
			: "all their courses",
	);

	if (levels.length === 1 && scope.courseIds.length === 0) {
		return "No courses, every target in this role's scope has been deleted.";
	}

	return levels.join(" → ");
}
