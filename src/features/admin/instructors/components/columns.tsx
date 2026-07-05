import type { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "date-fns";
import { CheckCircleIcon, XCircleIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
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
	pending:
		"bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
	approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
	rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const baseColumns: ColumnDef<IAdminInstructorProfile>[] = [
	{
		id: "name",
		header: "NAME",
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
		cell: ({ row }) => row.original.phoneNumber ?? "—",
	},
	{
		accessorKey: "verificationStatus",
		header: "STATUS",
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
		header: "JOINED",
		cell: ({ row }) =>
			formatDate(row.original?.createdAt ?? "", "yyyy-MM-dd (HH:mm)"),
	},
	{
		accessorKey: "verifiedAt",
		header: "APPROVED",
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
			cell: ({ row }) => <ActionsCell profile={row.original} status={status} />,
		},
	];
}
