import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EditIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { bannersKeys } from "#/features/admin/banners/constants";
import { useDeleteBanner } from "#/features/admin/banners/mutations";
import type { IBanner } from "#/features/admin/banners/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { BannerForm } from "./form";

interface BannerItemProps {
	item: IBanner;
}

export function BannerItem({ item }: BannerItemProps) {
	const queryClient = useQueryClient();
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const canUpdate = useHasPermission("banners", "update");
	const canDelete = useHasPermission("banners", "delete");

	const deleteMutation = useMutation({
		...useDeleteBanner(() => {
			queryClient.invalidateQueries({ queryKey: bannersKeys.all });
			setIsDeleteOpen(false);
		}),
	});

	return (
		<>
			<div className="group relative overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-sm">
				<div className="relative aspect-[16/6] w-full overflow-hidden bg-muted">
					<img
						src={item.imageUrl}
						alt={item.title}
						className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
					/>

					<Badge
						variant={item.isPublished ? "default" : "secondary"}
						className="absolute top-2 left-2 shadow-sm"
					>
						{item.isPublished ? "Published" : "Draft"}
					</Badge>

					{(canUpdate || canDelete) && (
						<div className="absolute inset-0 flex items-start justify-end gap-1.5 bg-black/0 p-2 opacity-0 transition-all duration-200 group-hover:bg-black/30 group-hover:opacity-100 group-focus-within:bg-black/30 group-focus-within:opacity-100">
							{canUpdate && (
								<Button
									variant="secondary"
									size="icon-sm"
									onClick={() => setIsEditOpen(true)}
									aria-label="Edit banner"
								>
									<EditIcon className="size-4" />
								</Button>
							)}
							{canDelete && (
								<Button
									variant="secondary"
									size="icon-sm"
									className="text-destructive"
									onClick={() => setIsDeleteOpen(true)}
									aria-label="Delete banner"
								>
									<TrashIcon className="size-4" />
								</Button>
							)}
						</div>
					)}
				</div>

				<div className="flex items-center justify-between gap-2 px-3 py-2.5">
					<p className="min-w-0 truncate text-sm font-medium">{item.title}</p>
					{item.category && (
						<Badge variant="outline" className="shrink-0 capitalize">
							{item.category}
						</Badge>
					)}
				</div>
			</div>

			{isEditOpen && (
				<EditDialog
					title="Edit Banner"
					description="Update banner details"
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<BannerForm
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
