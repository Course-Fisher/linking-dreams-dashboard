import type { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "date-fns";
import { CheckCircleIcon, XCircleIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { InstructorDetailsDialog } from "#/features/admin/instructors/components/details-dialog";
import { RejectInstructorDialog } from "#/features/admin/instructors/components/reject-dialog";
import { useReviewProfile } from "#/features/admin/instructors/mutations";
import type { IAdminInstructorProfile } from "#/features/admin/instructors/types";
import { cn } from "#/lib/utils";

export type TeacherStatus = "pending" | "approved" | "rejected";

function ActionsCell({
	profile,
	status,
}: {
	profile: IAdminInstructorProfile;
	status: TeacherStatus;
}) {
	const [isApproveOpen, setIsApproveOpen] = useState(false);
	const [isRejectOpen, setIsRejectOpen] = useState(false);

	const reviewProfile = useReviewProfile({
		onSuccess: () => {
			setIsApproveOpen(false);
			setIsRejectOpen(false);
		},
	});

	return (
		<>
			<div className="flex gap-2">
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

const statusBadgeClasses = {
	pending: "badge-warning",
	approved: "badge-success",
	rejected: "badge-danger",
};

// Sortable column ids map to the backend teacher sortBy keys: the status
// column's id is "status" (not "verificationStatus"); createdAt/verifiedAt
// match directly. Name/phone sort on joined/absent data, so they're static.
const baseColumns: ColumnDef<IAdminInstructorProfile>[] = [
	{
		id: "name",
		header: "NAME",
		enableSorting: false,
		cell: ({ row }) => (
			<InstructorDetailsDialog
				profile={row.original}
				trigger={
					<button type="button" className="flex items-center gap-2 font-medium">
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
					</button>
				}
			/>
		),
	},
	{
		accessorKey: "phoneNumber",
		header: "PHONE",
		enableSorting: false,
		cell: ({ row }) => row.original.phoneNumber ?? "—",
	},
	{
		id: "status",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="STATUS" />
		),
		cell: ({ row }) => (
			<Badge
				className={cn(
					"uppercase",
					statusBadgeClasses[row.original.verificationStatus],
				)}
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
		cell: ({ row }) =>
			formatDate(row.original?.createdAt ?? "", "yyyy-MM-dd (HH:mm)"),
	},
	{
		accessorKey: "verifiedAt",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="APPROVED" />
		),
		cell: ({ row }) => {
			const date = row.original?.verifiedAt;
			if (!date) {
				return <span>—</span>;
			}

			return formatDate(date, "yyyy-MM-dd (HH:mm)");
		},
	},
];

export function getTeacherColumns(
	status: TeacherStatus,
): ColumnDef<IAdminInstructorProfile>[] {
	return [
		...baseColumns,
		{
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			enableSorting: false,
			cell: ({ row }) => <ActionsCell profile={row.original} status={status} />,
		},
	];
}
