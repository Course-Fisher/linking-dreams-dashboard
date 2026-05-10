import { DeleteDialog } from "#/components/common/dialog/delete-dialog";
import { EditDialog } from "#/components/common/dialog/edit-dialog";
import { Button } from "#/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import type { UseMutationResult } from "@tanstack/react-query";
import { EditIcon, MoreHorizontal, TrashIcon } from "lucide-react";
import { useEffect, useState } from "react";

interface WithId {
  id: string | number;
}

interface FormProps<T> {
  initialValues: T;
  onSubmit: (values: Partial<T>) => void;
  isPending: boolean;
}

interface DataTableActionsProps<T extends WithId> {
  item: T;
  mutationUpdate?: UseMutationResult<
    unknown,
    Error,
    { id: T["id"]; data: any }
  >;
  mutationDelete?: UseMutationResult<unknown, Error, T["id"]>;
  EditForm?: React.ComponentType<FormProps<T>>;
}

export function DataTableActions<T extends WithId>({
  item,
  mutationUpdate,
  mutationDelete,
  EditForm: Form,
}: DataTableActionsProps<T>) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const canEdit = !!Form && !!mutationUpdate;

  useEffect(() => {
    if (mutationUpdate?.isSuccess) setIsEditOpen(false);
  }, [mutationUpdate?.isSuccess]);

  useEffect(() => {
    if (mutationDelete?.isSuccess) setIsDeleteOpen(false);
  }, [mutationDelete?.isSuccess]);

  const handleEditOpen = () => {
    setIsEditOpen(true);
  };

  const handleDeleteOpen = () => {
    setIsDeleteOpen(true);
  };

  const onUpdate = (values: Partial<T>) => {
    mutationUpdate?.mutate({ id: item.id, data: values });
  };

  const onDelete = () => {
    mutationDelete?.mutate(item.id);
  };

  if (!canEdit && !mutationDelete) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Open actions</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          {canEdit && (
            <DropdownMenuItem onClick={handleEditOpen}>
              <EditIcon />
              Edit
            </DropdownMenuItem>
          )}

          {mutationDelete && (
            <DropdownMenuItem variant="destructive" onClick={handleDeleteOpen}>
              <TrashIcon />
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {canEdit && (
        <EditDialog
          title="Edit"
          description=""
          isOpen={isEditOpen}
          onOpenChange={setIsEditOpen}
        >
          <Form
            initialValues={item}
            onSubmit={onUpdate}
            isPending={mutationUpdate!.isPending}
          />
        </EditDialog>
      )}

      {mutationDelete && (
        <DeleteDialog
          isOpen={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          isPending={mutationDelete.isPending}
          onConfirm={onDelete}
        />
      )}
    </>
  );
}
