import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Combobox } from "#/components/shared/combobox";
import { GroupedCombobox } from "#/components/shared/grouped-combobox";
import { SelectFilter } from "#/components/shared/select-filter";
import { Label } from "#/components/ui/label";
import { Switch } from "#/components/ui/switch";
import { getNotificationFiltersOptions } from "#/features/shared/notifications/queries";
import { getUsersOptions } from "#/features/shared/organization/queries";
import { ALL, AUDIENCE_ITEMS } from "../constants";
import type { INotificationsSearch } from "../schema";

export function NotificationFilters() {
	const search = useSearch({ from: "/_protected/admin/notifications/" });
	const navigate = useNavigate({ from: "/admin/notifications/" });

	const { data: filterOptions } = useQuery(getNotificationFiltersOptions());
	const { data: rawUsers = [] } = useQuery(getUsersOptions());
	const users = rawUsers as ((typeof rawUsers)[number] & {
		accountType?: string | null;
	})[];

	const update = (patch: Partial<INotificationsSearch>) => {
		navigate({
			search: (prev) => ({ ...prev, ...patch, page: 1 }),
			replace: true,
		});
	};

	const categoryItems = [
		{ value: ALL, label: "All categories" },
		...(filterOptions?.categories ?? []),
	];

	const typeLabels = new Map(
		(filterOptions?.types ?? []).map((t) => [t.value, t.label]),
	);

	const typeGroups = (filterOptions?.categories ?? [])
		.filter((c) => search.category === ALL || c.value === search.category)
		.map((c) => ({
			value: c.value,
			label: c.label,
			items: c.types.map((value) => ({
				value,
				label: typeLabels.get(value) ?? value,
			})),
		}))
		.filter((group) => group.items.length > 0);

	const recipientGroups = [
		{
			value: "admin",
			label: "Admins",
			items: users.filter((user) => user.role === "admin"),
		},
		{
			value: "instructor",
			label: "Instructors",
			items: users.filter(
				(user) => user.role !== "admin" && user.accountType === "instructor",
			),
		},
		{
			value: "student",
			label: "Students",
			items: users.filter(
				(user) => user.role !== "admin" && user.accountType !== "instructor",
			),
		},
	]
		.map((group) => ({
			...group,
			items: group.items.map((user) => ({
				value: user.id,
				label: user.name,
				description: user.email,
				image: user.image,
			})),
		}))
		.filter((group) => group.items.length > 0);

	return (
		<>
			<Combobox
				groups={recipientGroups}
				value={search.recipientId}
				onSelect={(value) => update({ recipientId: value })}
				placeholder="Recipient"
				className="w-56"
			/>
			<SelectFilter
				value={search.audience}
				onValueChange={(value) =>
					update({ audience: value as INotificationsSearch["audience"] })
				}
				placeholder="Recipient type"
				items={AUDIENCE_ITEMS}
			/>
			<SelectFilter
				value={search.category}
				onValueChange={(value) => update({ category: value, type: "" })}
				placeholder="Category"
				items={categoryItems}
			/>
			<GroupedCombobox
				groups={typeGroups}
				value={search.type}
				onSelect={(value) => update({ type: value })}
				placeholder="Type"
				emptyText="No matching type."
				className="w-56"
			/>
			<div className="flex h-8 items-center gap-2 rounded-md border px-3">
				<Switch
					id="notifications-unread-only"
					size="sm"
					checked={search.unreadOnly}
					onCheckedChange={(checked) => update({ unreadOnly: checked })}
				/>
				<Label
					htmlFor="notifications-unread-only"
					className="text-muted-foreground text-xs font-normal"
				>
					Unread only
				</Label>
			</div>
		</>
	);
}
