import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { Button } from "#/components/ui/button";
import { InstructorDetailsDialog } from "#/features/admin/instructors/components/details-dialog";
import { RejectInstructorDialog } from "#/features/admin/instructors/components/reject-dialog";
import { useReviewProfile } from "#/features/admin/instructors/mutations";
import type { IAdminInstructorProfile } from "#/features/admin/instructors/types";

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
			<div className="flex justify-end gap-2">
				{status !== "approved" && (
					<Button size="sm" onClick={() => setIsApproveOpen(true)}>
						Approve
					</Button>
				)}
				{status !== "rejected" && (
					<Button
						size="sm"
						variant="destructive"
						onClick={() => setIsRejectOpen(true)}
					>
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

const baseColumns: ColumnDef<IAdminInstructorProfile>[] = [
	{
		id: "name",
		header: "Name",
		cell: ({ row }) => (
			<InstructorDetailsDialog
				profile={row.original}
				trigger={
					<button
						type="button"
						className="flex items-center gap-2 font-medium hover:underline"
					>
						<img
							src={row.original.profileImage}
							alt={row.original.user.name}
							className="size-8 rounded-full object-cover"
						/>
						{row.original.user.name}
					</button>
				}
			/>
		),
	},
	{
		id: "email",
		header: "Email",
		cell: ({ row }) => row.original.user.email,
	},
	{
		accessorKey: "phoneNumber",
		header: "Phone",
		cell: ({ row }) => row.original.phoneNumber ?? "—",
	},
	{
		accessorKey: "yearsOfExperience",
		header: "Experience",
		cell: ({ row }) =>
			row.original.yearsOfExperience != null
				? `${row.original.yearsOfExperience} yrs`
				: "—",
	},
	{
		accessorKey: "verifiedAt",
		header: "Approved",
		cell: ({ row }) =>
			row.original.verifiedAt
				? new Date(row.original.verifiedAt).toLocaleDateString()
				: "—",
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
