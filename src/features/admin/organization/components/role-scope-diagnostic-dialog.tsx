import { useQuery } from "@tanstack/react-query";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { getRoleScopeDiagnosticOptions } from "#/features/shared/organization/queries";
import type { IRoleScopeDiagnostic } from "#/features/shared/organization/types";

function Stat({ label, value }: { label: string; value: number | null }) {
	return (
		<div className="flex flex-col gap-1 rounded-lg border p-3">
			<span className="text-xs text-muted-foreground">{label}</span>
			<span className="text-lg font-semibold tabular-nums">
				{value === null ? "Not set" : value}
			</span>
		</div>
	);
}

function DiagnosticBody({ data }: { data: IRoleScopeDiagnostic }) {
	return (
		<div className="flex flex-col gap-5">
			<section className="flex flex-col gap-2">
				<h3 className="text-sm font-bold">What we found</h3>
				<ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
					{data.findings.map((finding) => (
						<li key={finding}>{finding}</li>
					))}
				</ul>
			</section>

			<section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
				<Stat label="All courses" value={data.totals.courses} />
				<Stat label="In chosen categories" value={data.totals.inCategories} />
				<Stat label="By chosen instructors" value={data.totals.byInstructors} />
				<Stat label="In chosen courses" value={data.totals.inCourseList} />
				<Stat label="Visible to this role" value={data.totals.visibleToRole} />
			</section>

			{data.scopeRows.length > 0 && (
				<section className="flex flex-col gap-2">
					<h3 className="text-sm font-bold">Scope</h3>
					<ul className="flex flex-col gap-1.5 text-sm">
						{data.scopeRows.map((row) => (
							<li
								key={`${row.scopeType}-${row.targetId}`}
								className="flex items-center gap-2"
							>
								<Badge variant="outline" className="capitalize">
									{row.scopeType}
								</Badge>
								<span>{row.targetLabel ?? "Deleted"}</span>
								{row.isOrphaned && <Badge variant="destructive">Missing</Badge>}
							</li>
						))}
					</ul>
				</section>
			)}

			{data.sampleVisibleCourses.length > 0 && (
				<section className="flex flex-col gap-2">
					<h3 className="text-sm font-bold">Courses this role sees</h3>
					<ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
						{data.sampleVisibleCourses.map((course) => (
							<li key={course.id}>{course.title}</li>
						))}
					</ul>
				</section>
			)}

			<section className="flex flex-col gap-2">
				<h3 className="text-sm font-bold">Members with this role</h3>
				{data.members.length === 0 ? (
					<p className="text-sm text-muted-foreground">No one yet.</p>
				) : (
					<ul className="flex flex-col gap-1 text-sm">
						{data.members.map((member) => (
							<li key={member.userId}>
								{member.name}
								{member.otherRoles.length > 0 && (
									<span className="text-muted-foreground">
										{" "}
										also {member.otherRoles.join(", ")}
									</span>
								)}
							</li>
						))}
					</ul>
				)}
			</section>
		</div>
	);
}

export function RoleScopeDiagnosticDialog({
	roleId,
	roleName,
	isOpen,
	onOpenChange,
}: {
	roleId: string;
	roleName: string;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { data, isLoading, isError, refetch } = useQuery({
		...getRoleScopeDiagnosticOptions(roleId),
		enabled: isOpen,
	});

	return (
		<ViewDialog
			title={`Check “${roleName}” access`}
			description="Why this role sees the courses it does."
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			{isLoading && <LoadingState text="Checking…" />}
			{isError && (
				<ErrorState
					text="We couldn't run the check. Please try again."
					reset={() => refetch()}
				/>
			)}
			{data && <DiagnosticBody data={data} />}
		</ViewDialog>
	);
}
