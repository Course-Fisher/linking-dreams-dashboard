import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EditIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Badge } from "#/components/ui/badge";
import { TableCell, TableRow } from "#/components/ui/table";
import { couponsKeys } from "#/features/admin/coupons/constants";
import { useDeleteCoupon } from "#/features/admin/coupons/mutations";
import type { ICoupon } from "#/features/admin/coupons/types";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatMoney } from "#/lib/format";
import { CouponForm } from "./form";

function formatValue(coupon: ICoupon) {
	return coupon.type === "percentage"
		? `${coupon.value}%`
		: formatMoney(coupon.value);
}

export function CouponRow({ item }: { item: ICoupon }) {
	const queryClient = useQueryClient();
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const canUpdate = useHasPermission("coupons", "update");
	const canDelete = useHasPermission("coupons", "delete");

	const deleteMutation = useMutation({
		...useDeleteCoupon(() => {
			queryClient.invalidateQueries({ queryKey: couponsKeys.all });
			setIsDeleteOpen(false);
		}),
	});

	return (
		<>
			<TableRow>
				<TableCell className="font-mono font-medium">{item.code}</TableCell>
				<TableCell>{formatValue(item)}</TableCell>
				<TableCell>
					{item.maxRedemptions ?? "∞"} (limit {item.perUserLimit}/user)
				</TableCell>
				<TableCell>
					{item.courses.length > 0
						? `${item.courses.length} course(s)`
						: "Platform-wide"}
				</TableCell>
				<TableCell>
					<Badge variant={item.isActive ? "default" : "secondary"}>
						{item.isActive ? "Active" : "Inactive"}
					</Badge>
				</TableCell>
				<TableCell className="text-right">
					<div className="flex justify-end gap-0.5">
						{canUpdate && (
							<IconAction
								label="Edit coupon"
								tooltip="Edit"
								onClick={() => setIsEditOpen(true)}
							>
								<EditIcon />
							</IconAction>
						)}
						{canDelete && (
							<IconAction
								label="Delete coupon"
								tooltip="Delete"
								onClick={() => setIsDeleteOpen(true)}
								isPending={deleteMutation.isPending}
								destructive
							>
								<TrashIcon />
							</IconAction>
						)}
					</div>
				</TableCell>
			</TableRow>

			{isEditOpen && (
				<FormDialog
					title="Edit coupon"
					description="Update the coupon's code, limits, validity and reach"
					open={isEditOpen}
					onOpenChange={setIsEditOpen}
					modal={false}
				>
					<CouponForm
						initialValues={item}
						onSuccess={() => setIsEditOpen(false)}
						onCancel={() => setIsEditOpen(false)}
					/>
				</FormDialog>
			)}

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(item.id)}
				/>
			)}
		</>
	);
}
