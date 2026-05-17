import { DeleteDialog } from "#/components/common/dialog/delete-dialog";
import { EditDialog } from "#/components/common/dialog/edit-dialog";
import { Button } from "#/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "#/components/ui/item";
import type { IBanner } from "#/features/common/types/banner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EditIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { bannersKeys, useDeleteBanner } from "../../api/banners";
import { BannerForm } from "./form";

interface BannerItemProps {
  item: IBanner;
}

export function BannerItem({ item }: BannerItemProps) {
  const queryClient = useQueryClient();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const deleteMutation = useMutation({
    ...useDeleteBanner(() => {
      queryClient.invalidateQueries({ queryKey: bannersKeys.all });
      setIsDeleteOpen(false);
    }),
  });

  return (
    <>
      <Item variant={item.isPublished ? "primary" : "muted"}>
        <ItemMedia variant="image">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="object-cover w-full h-full"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{item.title}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setIsEditOpen(true)}
          >
            <EditIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-destructive"
            onClick={() => setIsDeleteOpen(true)}
          >
            <TrashIcon className="h-4 w-4" />
          </Button>
        </ItemActions>
      </Item>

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
