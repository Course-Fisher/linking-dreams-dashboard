import { useState } from "react";
import { EditIcon, TrashIcon, LinkIcon, ImageIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { Badge } from "#/components/ui/badge";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "#/components/ui/item";
import { EditDialog } from "#/components/common/dialog/edit-dialog";
import { DeleteDialog } from "#/components/common/dialog/delete-dialog";
import { BannerForm } from "./banner-form";
import { useUpdateBanner, useDeleteBanner } from "../../api/banners";
import type { IBanner } from "#/features/common/types/banner";

interface BannerItemProps {
  item: IBanner;
}

export function BannerItem({ item }: BannerItemProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const updateMutation = useUpdateBanner(() => setIsEditOpen(false));
  const deleteMutation = useDeleteBanner(() => setIsDeleteOpen(false));

  return (
    <>
      <Item variant={item.isPublished ? "primary" : "muted"}>
        <ItemMedia>
          <div className="w-16 h-16 rounded overflow-hidden border bg-muted flex items-center justify-center">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.title} className="object-cover w-full h-full" />
            ) : (
              <ImageIcon className="text-muted-foreground" />
            )}
          </div>
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="flex items-center gap-2">
            {item.title}
            <Badge variant="outline" className="text-[10px] h-4">
              Order: {item.order}
            </Badge>
          </ItemTitle>
          <ItemDescription className="flex flex-col gap-1">
            {item.category && (
              <span className="text-xs font-medium text-primary">
                Category: {item.category}
              </span>
            )}
            {item.linkUrl && (
              <span className="flex items-center gap-1 text-xs truncate">
                <LinkIcon className="h-3 w-3" />
                {item.linkUrl}
              </span>
            )}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <div className="flex flex-col items-end gap-2">
            <Badge variant={item.isPublished ? "default" : "secondary"}>
              {item.isPublished ? "Published" : "Draft"}
            </Badge>
            <div className="flex gap-1">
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
            </div>
          </div>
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
            onSubmit={(values) =>
              updateMutation.mutationFn({ id: item.id, payload: values })
            }
            isPending={updateMutation.mutationFn === undefined} // Placeholder for isPending check
          />
        </EditDialog>
      )}

      {isDeleteOpen && (
        <DeleteDialog
          isOpen={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          isPending={false} // Managed by mutation
          onConfirm={() => deleteMutation.mutationFn(item.id)}
        />
      )}
    </>
  );
}
