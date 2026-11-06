import { useQuery, useQueryClient } from "@tanstack/react-query";
import { HeadsetIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { DraggableList } from "#/components/shared/draggable-list";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { Button } from "#/components/ui/button";
import { ContactItem } from "#/features/admin/customer-care/components/contact-item";
import { CustomerCareForm } from "#/features/admin/customer-care/components/form";
import {
	CUSTOMER_CARE_CHANNELS,
	customerCareKeys,
} from "#/features/admin/customer-care/constants";
import {
	useDeleteCustomerCareContact,
	useReorderCustomerCareContacts,
} from "#/features/admin/customer-care/mutations";
import { getCustomerCareContactsOptions } from "#/features/admin/customer-care/queries";
import type {
	CustomerCareChannel,
	ICustomerCareContact,
} from "#/features/admin/customer-care/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const ALL = "all";

const STATUS_ITEMS = [
	{ value: ALL, label: "All statuses" },
	{ value: "active", label: "Active" },
	{ value: "inactive", label: "Inactive" },
];

const CHANNEL_ITEMS = [
	{ value: ALL, label: "All channels" },
	...CUSTOMER_CARE_CHANNELS,
];

const emptyArt = <HeadsetIcon className="size-10 text-muted-foreground" />;

export function CustomerCareView() {
	const queryClient = useQueryClient();
	const [channel, setChannel] = useState(ALL);
	const [status, setStatus] = useState(ALL);

	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [editing, setEditing] = useState<ICustomerCareContact | null>(null);
	const [deleting, setDeleting] = useState<ICustomerCareContact | null>(null);

	const canUpdate = useHasPermission("settings", "update");
	const deleteMutation = useDeleteCustomerCareContact(() => setDeleting(null));
	const reorderMutation = useReorderCustomerCareContacts();

	const params = {
		channel: channel === ALL ? undefined : (channel as CustomerCareChannel),
		isActive: status === ALL ? undefined : status === "active",
	};
	const { data, isLoading } = useQuery(getCustomerCareContactsOptions(params));
	const contacts = data ?? [];

	// Reordering a filtered subset would renumber it against hidden rows.
	const isFiltered = channel !== ALL || status !== ALL;
	const canReorder = canUpdate && !isFiltered && contacts.length > 1;

	function handleReorder(orders: { id: number; order: number }[]) {
		const orderMap = new Map(orders.map((o) => [o.id, o.order]));
		queryClient.setQueryData(
			customerCareKeys.list(params),
			contacts
				.map((c) => ({ ...c, order: orderMap.get(c.id) ?? c.order }))
				.sort((a, b) => a.order - b.order),
		);
		reorderMutation.mutate(orders);
	}

	const renderContact = (contact: ICustomerCareContact) => (
		<ContactItem
			contact={contact}
			draggable={canReorder}
			onEdit={canUpdate ? setEditing : undefined}
			onDelete={canUpdate ? setDeleting : undefined}
		/>
	);

	return (
		<>
			<ListCard
				title="Customer care"
				description={
					canReorder
						? "Support contacts shown to students. Drag to change the order they appear in."
						: "Support contacts shown to students in the app and on the website"
				}
				isLoading={isLoading}
				loading={<LoadingState art={emptyArt} text="Loading contacts…" />}
				toolbar={
					<>
						<SelectFilter
							value={channel}
							onValueChange={setChannel}
							className="w-full sm:w-44"
							items={CHANNEL_ITEMS}
						/>
						<SelectFilter
							value={status}
							onValueChange={setStatus}
							className="w-full sm:w-40"
							items={STATUS_ITEMS}
						/>
						{canUpdate && (
							<Button onClick={() => setIsCreateOpen(true)}>
								<PlusIcon /> Create
							</Button>
						)}
					</>
				}
			>
				{contacts.length === 0 ? (
					<EmptyState
						art={emptyArt}
						title={
							isFiltered
								? "No contacts match these filters."
								: "No customer care contacts yet, add one so students know how to reach you."
						}
					/>
				) : (
					<>
						{canUpdate && isFiltered && contacts.length > 1 && (
							<p className="mb-3 text-muted-foreground text-sm">
								Clear the filters to reorder contacts.
							</p>
						)}
						<DraggableList
							items={contacts}
							getItemId={(c) => String(c.id)}
							getItemLabel={(c) => c.label}
							itemNoun="contact"
							renderItem={renderContact}
							onReorder={handleReorder}
							isPending={reorderMutation.isPending}
						/>
					</>
				)}
			</ListCard>

			<FormDialog
				title="New contact"
				description="Add a way for students to reach customer care"
				open={isCreateOpen}
				onOpenChange={setIsCreateOpen}
			>
				<CustomerCareForm
					onSuccess={() => setIsCreateOpen(false)}
					onCancel={() => setIsCreateOpen(false)}
				/>
			</FormDialog>

			<FormDialog
				title="Edit contact"
				description="Update this customer care contact"
				open={!!editing}
				onOpenChange={(open) => {
					if (!open) setEditing(null);
				}}
			>
				{editing && (
					<CustomerCareForm
						initialValues={editing}
						onSuccess={() => setEditing(null)}
						onCancel={() => setEditing(null)}
					/>
				)}
			</FormDialog>

			{deleting && (
				<DeleteDialog
					isOpen={!!deleting}
					onOpenChange={(open) => {
						if (!open) setDeleting(null);
					}}
					isPending={deleteMutation.isPending}
					title="Delete this contact?"
					description={`"${deleting.label}" will no longer be shown to students. This cannot be undone.`}
					onConfirm={() => deleteMutation.mutate(deleting.id)}
				/>
			)}
		</>
	);
}
