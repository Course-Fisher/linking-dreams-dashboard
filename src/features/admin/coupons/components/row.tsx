import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EditIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { TableCell, TableRow } from "#/components/ui/table";
import { couponsKeys } from "#/features/admin/coupons/constants";
import { useDeleteCoupon } from "#/features/admin/coupons/mutations";
import type { ICoupon } from "#/features/admin/coupons/types";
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
					<div className="flex justify-end gap-1.5">
						{canUpdate && (
							<Button
								variant="ghost"
								size="icon-sm"
								onClick={() => setIsEditOpen(true)}
								aria-label="Edit coupon"
							>
								<EditIcon className="size-4" />
							</Button>
						)}
						{canDelete && (
							<Button
								variant="ghost"
								size="icon-sm"
								className="text-destructive"
								onClick={() => setIsDeleteOpen(true)}
								aria-label="Delete coupon"
							>
								<TrashIcon className="size-4" />
							</Button>
						)}
					</div>
				</TableCell>
			</TableRow>

			{isEditOpen && (
				<EditDialog
					title="Edit Coupon"
					description="Update coupon details"
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<CouponForm
						initialValues={item}
						onSuccess={() => setIsEditOpen(false)}
					/>
				</EditDialog>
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
