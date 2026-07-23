import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EditIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { advertisementsKeys } from "#/features/shared/advertisements/constants";
import { useDeleteAdvertisement } from "#/features/shared/advertisements/mutations";
import type { IAdvertisement } from "#/features/shared/advertisements/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { AdvertisementForm } from "./form";

interface AdvertisementItemProps {
	item: IAdvertisement;
}

export function AdvertisementItem({ item }: AdvertisementItemProps) {
	const queryClient = useQueryClient();
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const canUpdate = useHasPermission("advertisements", "update");
	const canDelete = useHasPermission("advertisements", "delete");

	const deleteMutation = useMutation({
		...useDeleteAdvertisement(() => {
			queryClient.invalidateQueries({ queryKey: advertisementsKeys.all });
			setIsDeleteOpen(false);
		}),
	});

	return (
		<>
			<div className="group relative overflow-hidden rounded-lg border bg-card transition-colors hover:border-primary/30">
				<div className="relative aspect-[16/6] w-full overflow-hidden bg-muted">
					{item.imageUrl ? (
						<img
							src={item.imageUrl}
							alt={item.title}
							className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
						/>
					) : (
						<div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
							No image
						</div>
					)}

					<Badge
						variant={item.isPublished ? "default" : "secondary"}
						className="absolute top-2 left-2"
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
									aria-label="Edit advertisement"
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
									aria-label="Delete advertisement"
								>
									<TrashIcon className="size-4" />
								</Button>
							)}
						</div>
					)}
				</div>

				<div className="flex items-center justify-between gap-2 px-3 py-2.5">
					<p className="min-w-0 truncate text-sm font-medium">{item.title}</p>
					<div className="flex shrink-0 gap-1.5">
						<Badge variant="outline" className="capitalize">
							{item.type}
						</Badge>
						<Badge variant="outline" className="capitalize">
							{item.placement}
						</Badge>
					</div>
				</div>
			</div>

			{isEditOpen && (
				<EditDialog
					title="Edit Advertisement"
					description="Update advertisement details"
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<AdvertisementForm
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
