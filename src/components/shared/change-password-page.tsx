import { ChangePasswordForm } from "#/components/shared/change-password-form";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { ScrollArea } from "#/components/ui/scroll-area";

/**
 * Standalone Change Password page, shared by the admin and instructor personas.
 * Uses the same page shell as Passkeys/Profile (a full-height scroll area
 * stacking cards) so the account settings surfaces read as one.
 */
export function ChangePasswordPage() {
	return (
		<div className="flex h-full min-h-0 flex-1 flex-col py-4">
			<ScrollArea className="h-full">
				<div className="flex flex-col gap-4 pr-4">
					<Card>
						<CardHeader>
							<CardTitle>Change password</CardTitle>
							<CardDescription>
								Update the password you use to sign in. For your security, you'll
								be signed out on your other devices.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<ChangePasswordForm />
						</CardContent>
					</Card>
				</div>
			</ScrollArea>
		</div>
	);
}
