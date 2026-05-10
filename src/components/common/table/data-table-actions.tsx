import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, Trash } from "lucide-react";
import { EditDialog } from "../dialog/edit-dialog";
import { DeleteDialog } from "../dialog/delete-dialog";

interface DataTableActionsProps {
  entityName: string;
  onDelete?: () => void;
  isDeletePending?: boolean;
  editDialog?: {
    title: string;
    description: string;
    content: ReactNode;
  };
  children?: ReactNode;
}

export function DataTableActions({
  entityName,
  onDelete,
  isDeletePending = false,
  editDialog,
  children,
}: DataTableActionsProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className="flex gap-2">
      {editDialog && (
        <Button variant="outline" size="sm" onClick={() => setIsEditOpen(true)}>
          <Pencil className="mr-2 h-4 w-4" /> Edit Info
        </Button>
      )}

      {children}

      {onDelete && (
        <Button
          variant="destructive"
          size="sm"
          onClick={() => setIsDeleteOpen(true)}
        >
          <Trash className="h-4 w-4" />
        </Button>
      )}

      {editDialog && (
        <EditDialog
          title={editDialog.title}
          description={editDialog.description}
          isOpen={isEditOpen}
          onOpenChange={setIsEditOpen}
        >
          {editDialog.content}
        </EditDialog>
      )}

      {onDelete && (
        <DeleteDialog
          title={`Delete ${entityName}`}
          description={`Are you sure you want to delete this ${entityName.toLowerCase()}? This action cannot be undone.`}
          isOpen={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          isPending={isDeletePending}
          onConfirm={onDelete}
        />
      )}
    </div>
  );
}
