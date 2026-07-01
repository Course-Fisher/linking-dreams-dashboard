import { Button } from "#/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#/components/ui/dialog";
import { PlusIcon } from "lucide-react";
import type { ReactNode } from "react";

interface CreateDialogProps {
  title: string;
  description: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  /**
   * Radix modal dialogs set `document.body.style.pointerEvents = "none"`
   * while open, re-enabling it only on the dialog's own content node. A
   * base-ui Combobox popup portals to a sibling node under `<body>`, so its
   * clicks get silently swallowed. Pass `false` for dialogs containing a
   * Combobox.
   */
  modal?: boolean;
}

export function CreateDialog({
  title,
  description,
  isOpen,
  onOpenChange,
  children,
}: CreateDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon />
          Create
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div>{children}</div>
      </DialogContent>
    </Dialog>
  );
}

export function CreateDialogV2({
  title,
  description,
  isOpen,
  onOpenChange,
  children,
  modal = true,
}: CreateDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange} modal={modal}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div>{children}</div>
      </DialogContent>
    </Dialog>
  );
}
