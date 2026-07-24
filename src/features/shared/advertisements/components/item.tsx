import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EditIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { ImagePlaceholderArt } from "#/components/shared/empty-state-art";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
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
			<Item variant="outline">
				<ItemMedia variant="image">
					{item.imageUrl ? (
						<img src={item.imageUrl} alt={item.title} />
					) : (
						<ImagePlaceholderArt className="w-full" />
					)}
				</ItemMedia>
				<ItemContent>
					<ItemTitle>
						{item.title}
						<Badge variant={item.isPublished ? "default" : "secondary"}>
							{item.isPublished ? "Published" : "Draft"}
						</Badge>
					</ItemTitle>
					<ItemDescription>
						<Badge variant="outline" className="capitalize">
							{item.type}
						</Badge>{" "}
						<Badge variant="outline" className="capitalize">
							{item.placement}
						</Badge>
					</ItemDescription>
				</ItemContent>
				{(canUpdate || canDelete) && (
					<ItemActions>
						{canUpdate && (
							<Button
								variant="ghost"
								size="icon-sm"
								onClick={() => setIsEditOpen(true)}
								aria-label="Edit advertisement"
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
								aria-label="Delete advertisement"
							>
								<TrashIcon className="size-4" />
							</Button>
						)}
					</ItemActions>
				)}
			</Item>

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
