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
			<div className="group relative overflow-hidden rounded-lg border bg-card transition-all hover:border-primary/40 hover:shadow-md">
				<div className="relative aspect-[16/6] w-full overflow-hidden bg-muted">
					<img
						src={item.imageUrl}
						alt={item.title}
						className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
					/>

					<Badge
						variant={item.isPublished ? "default" : "secondary"}
						className="absolute top-3 left-3"
					>
						{item.isPublished ? "Published" : "Draft"}
					</Badge>

					{(canUpdate || canDelete) && (
						<div className="absolute inset-0 flex items-start justify-end gap-2 bg-black/0 p-3 opacity-0 transition-all duration-200 group-hover:bg-black/20 group-hover:opacity-100 group-focus-within:bg-black/20 group-focus-within:opacity-100">
							{canUpdate && (
								<Button
									variant="secondary"
									size="icon-sm"
									onClick={() => setIsEditOpen(true)}
									aria-label="Edit banner"
									className="bg-white/90 text-foreground hover:bg-white"
								>
									<EditIcon className="size-4" />
								</Button>
							)}
							{canDelete && (
								<Button
									variant="secondary"
									size="icon-sm"
									className="bg-white/90 text-destructive hover:bg-white hover:text-destructive"
									onClick={() => setIsDeleteOpen(true)}
									aria-label="Delete banner"
								>
									<TrashIcon className="size-4" />
								</Button>
							)}
						</div>
					)}
				</div>

				<div className="flex items-center justify-between gap-2 border-t px-4 py-3">
					<p className="min-w-0 truncate text-sm font-medium">{item.title}</p>
					{item.category && (
						<Badge variant="outline" className="shrink-0 capitalize text-xs">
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
