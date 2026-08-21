import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircleIcon, XCircleIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { RejectInstructorDialog } from "#/features/admin/instructors/components/reject-dialog";
import { useReviewProfile } from "#/features/admin/instructors/mutations";
import type { IAdminInstructorProfile } from "#/features/admin/instructors/types";
import { AccountActions } from "#/features/shared/accounts/components/account-actions";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDateTime } from "#/lib/date";

export type TeacherStatus = "all" | "pending" | "approved" | "rejected";

function ActionsCell({ profile }: { profile: IAdminInstructorProfile }) {
	const [isApproveOpen, setIsApproveOpen] = useState(false);
	const [isRejectOpen, setIsRejectOpen] = useState(false);
	const status = profile.verificationStatus;
	const canUpdate = useHasPermission("instructors", "update");

	const reviewProfile = useReviewProfile({
		onSuccess: () => {
			setIsApproveOpen(false);
			setIsRejectOpen(false);
		},
	});

	const accountActions = (
		<AccountActions
			audience="instructor"
			userId={profile.userId}
			name={profile.user.name || profile.user.email}
			account={profile.user}
		/>
	);

	if (!canUpdate)
		return <div className="flex justify-end">{accountActions}</div>;

	return (
		<>
			<div className="flex items-center justify-end gap-2">
				{status !== "approved" && (
					<Button size="sm" onClick={() => setIsApproveOpen(true)}>
						<CheckCircleIcon />
						Approve
					</Button>
				)}
				{status !== "rejected" && (
					<Button
						size="sm"
						variant="destructive"
						onClick={() => setIsRejectOpen(true)}
					>
						<XCircleIcon />
						Reject
					</Button>
				)}
				{accountActions}
			</div>

			{isApproveOpen && (
				<DeleteDialog
					isOpen={isApproveOpen}
					onOpenChange={setIsApproveOpen}
					isPending={reviewProfile.isPending}
					title="Approve instructor?"
					description="This will grant the instructor access to create and publish courses on the platform."
					confirmLabel="Approve"
					confirmVariant="default"
					onConfirm={() =>
						reviewProfile.mutate({
							id: profile.id,
							payload: { action: "approve" },
						})
					}
				/>
			)}

			{isRejectOpen && (
				<RejectInstructorDialog
					isOpen={isRejectOpen}
					onOpenChange={setIsRejectOpen}
					isPending={reviewProfile.isPending}
					onConfirm={(reason) =>
						reviewProfile.mutate({
							id: profile.id,
							payload: { action: "reject", reason },
						})
					}
				/>
			)}
		</>
	);
}

const statusBadgeVariant = {
	pending: "warning",
	approved: "success",
	rejected: "danger",
} as const;

const baseColumns: ColumnDef<IAdminInstructorProfile>[] = [
	{
		id: "name",
		header: "NAME",
		enableSorting: false,
		cell: ({ row }) => (
			<Link
				to="/admin/instructors/$instructorId"
				params={{ instructorId: String(row.original.id) }}
				className="flex items-center gap-2 font-medium"
			>
				<img
					src={row.original.profileImage}
					alt={row.original.user.name}
					className="size-8 rounded-full object-cover"
				/>
				<div className="flex flex-col items-start">
					<p className="hover:underline">{row.original.user.name}</p>
					<p className="text-sm text-muted-foreground">
						{row.original.user.email}
					</p>
				</div>
			</Link>
		),
	},
	{
		accessorKey: "phoneNumber",
		header: "PHONE",
		enableSorting: false,
		cell: ({ row }) => row.original.phoneNumber ?? "-",
	},
	{
		id: "status",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="STATUS" />
		),
		cell: ({ row }) => (
			<Badge
				variant={statusBadgeVariant[row.original.verificationStatus]}
				className="uppercase"
			>
				{row.original.verificationStatus}
			</Badge>
		),
	},
	{
		accessorKey: "createdAt",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="JOINED" />
		),
		cell: ({ row }) => formatDateTime(row.original?.createdAt),
	},
	{
		accessorKey: "verifiedAt",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="APPROVED" />
		),
		cell: ({ row }) => formatDateTime(row.original?.verifiedAt),
	},
];

export function getTeacherColumns(): ColumnDef<IAdminInstructorProfile>[] {
	return [
		...baseColumns,
		{
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			enableSorting: false,
			cell: ({ row }) => <ActionsCell profile={row.original} />,
		},
	];
}
