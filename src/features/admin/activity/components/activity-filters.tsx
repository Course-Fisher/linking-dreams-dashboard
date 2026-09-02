import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { DateRangePicker } from "#/components/shared/date-range-picker";
import { SelectFilter } from "#/components/shared/select-filter";
import { Label } from "#/components/ui/label";
import { Switch } from "#/components/ui/switch";
import { getActivityFiltersOptions } from "#/features/admin/activity/queries";

const ALL = "all";

function resourceLabel(resource: string): string {
	if (resource === "ac") return "Access control";
	return resource
		.split("_")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

function actionLabel(action: string): string {
	const spaced = action.replace(/_/g, " ");
	return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

const RESOURCE_GROUPS = [
	{
		label: "Learning",
		values: [
			"courses",
			"categories",
			"sections",
			"lessons",
			"assignments",
			"lesson_assignments",
			"resources",
			"lesson_resources",
			"announcements",
			"lesson_announcements",
			"reviews",
			"certificates",
			"module_offers",
			"advertisements",
			"banners",
			"faqs",
			"forums",
		],
	},
	{
		label: "People",
		values: ["students", "instructors", "enrollments", "instructor_documents"],
	},
	{
		label: "Finance",
		values: [
			"transactions",
			"refunds",
			"coupons",
			"finance",
			"finance_daybook",
			"finance_ledger",
		],
	},
	{
		label: "Administration",
		values: [
			"organization",
			"members",
			"invitations",
			"roles",
			"settings",
			"activity",
			"notifications",
			"ac",
		],
	},
	{
		label: "Access & security",
		values: ["auth"],
	},
];

const ACTION_GROUPS = [
	{
		label: "Record changes",
		values: [
			"create",
			"update",
			"delete",
			"upload",
			"delete_file",
			"issue",
			"template_updated",
			"profile_updated",
			"revenue_split_changed",
		],
	},
	{
		label: "Review & publish",
		values: [
			"submit_for_review",
			"publish",
			"request_changes",
			"reject",
			"review_feedback",
			"approve",
		],
	},
	{
		label: "Access & security",
		values: [
			"sign_in",
			"sign_out",
			"password_changed",
			"password_reset",
			"account_blocked",
			"sessions_revoked",
			"account_deleted",
			"suspended",
			"role_changed",
			"sent",
			"cancelled",
			"accepted",
			"removed",
			"manage",
		],
	},
	{
		label: "Read",
		values: ["read"],
	},
];

function buildGroups(
	defs: { label: string; values: string[] }[],
	values: string[],
	labelFor: (value: string) => string,
) {
	const seen = new Set<string>();
	const groups: { label: string; items: { value: string; label: string }[] }[] =
		[];

	for (const group of defs) {
		const items = values
			.filter((value) => group.values.includes(value))
			.map((value) => ({ value, label: labelFor(value) }));
		for (const item of items) seen.add(item.value);
		if (items.length > 0) groups.push({ label: group.label, items });
	}

	const rest = values
		.filter((value) => !seen.has(value))
		.map((value) => ({ value, label: labelFor(value) }));
	if (rest.length > 0) groups.push({ label: "Other", items: rest });

	return groups;
}

export function ActivityFilters() {
	const search = useSearch({ from: "/_protected/admin/activity/" });
	const navigate = useNavigate({ from: "/admin/activity/" });

	const { data: filters } = useQuery(getActivityFiltersOptions());

	const update = (patch: Record<string, string | boolean>) => {
		navigate({
			search: (prev) => ({ ...prev, ...patch, page: 1 }),
			replace: true,
		});
	};

	const selectedActorId = search.actorId || ALL;
	const selectedResource = search.resource || ALL;
	const selectedAction = search.action || ALL;

	const actorItems = [{ value: ALL, label: "All members" }];

	const actorGroups = [
		{
			label: "Members",
			items: (filters?.actors ?? []).map((actor) => ({
				value: actor.actorId ?? "",
				label: actor.actorName ?? actor.actorEmail ?? "Deleted user",
			})),
		},
	].filter((group) => group.items.length > 0);

	const resourceGroups = buildGroups(
		RESOURCE_GROUPS,
		filters?.resources ?? [],
		resourceLabel,
	);

	const actionGroups = buildGroups(
		ACTION_GROUPS,
		filters?.actions ?? [],
		actionLabel,
	);

	return (
		<div className="flex flex-wrap items-center gap-2">
			<div className="flex h-8 items-center gap-4 rounded-md border px-3">
				<div className="flex items-center gap-2">
					<Switch
						id="activity-exclude-self"
						size="sm"
						checked={!!search.excludeSelf}
						onCheckedChange={(checked) => update({ excludeSelf: checked })}
					/>
					<Label
						htmlFor="activity-exclude-self"
						className="text-muted-foreground text-xs font-normal"
					>
						Others only
					</Label>
				</div>
				<div className="flex items-center gap-2">
					<Switch
						id="activity-security-only"
						size="sm"
						checked={!!search.securityOnly}
						onCheckedChange={(checked) => update({ securityOnly: checked })}
					/>
					<Label
						htmlFor="activity-security-only"
						className="text-muted-foreground text-xs font-normal"
					>
						Security
					</Label>
				</div>
			</div>
			<SelectFilter
				value={selectedActorId}
				onValueChange={(value) =>
					update({ actorId: value === ALL ? "" : value })
				}
				placeholder="Member"
				className="w-full sm:w-44"
				items={actorItems}
				groups={actorGroups}
			/>
			<SelectFilter
				value={selectedResource}
				onValueChange={(value) =>
					update({ resource: value === ALL ? "" : value })
				}
				placeholder="Area"
				className="w-full sm:w-36"
				items={[{ value: ALL, label: "All areas" }]}
				groups={resourceGroups}
			/>
			<SelectFilter
				value={selectedAction}
				onValueChange={(value) =>
					update({ action: value === ALL ? "" : value })
				}
				placeholder="Action"
				className="w-full sm:w-36"
				items={[{ value: ALL, label: "All actions" }]}
				groups={actionGroups}
			/>
			<DateRangePicker
				from={search.from || undefined}
				to={search.to || undefined}
				onChange={(range) =>
					update({ from: range.from ?? "", to: range.to ?? "" })
				}
				className="w-full sm:w-auto"
			/>
		</div>
	);
}
