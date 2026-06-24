import { ChangePasswordForm } from "#/components/shared/change-password-form";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";

interface ChangePasswordDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function ChangePasswordDialog({
	open,
	onOpenChange,
}: ChangePasswordDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Change password</DialogTitle>
					<DialogDescription>
						Enter your current password and choose a new one. Other active
						sessions will be signed out.
					</DialogDescription>
				</DialogHeader>
				<ChangePasswordForm onSuccess={() => onOpenChange(false)} />
			</DialogContent>
		</Dialog>
	);
}
