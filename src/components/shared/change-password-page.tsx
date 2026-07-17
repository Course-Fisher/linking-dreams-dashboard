import { ChangePasswordForm } from "#/components/shared/change-password-form";
import { ListCard } from "#/components/shared/list-card";

/**
 * Standalone Change Password page, shared by the admin and instructor personas.
 * Uses the same single full-height `ListCard` shell as the Profile page so the
 * account settings surfaces read as one, filling the route's width and height
 * with the form scrolling inside rather than a small card floating at the top.
 */
export function ChangePasswordPage() {
	return (
		<ListCard
			title="Change password"
			description="Update the password you use to sign in. For your security, you'll be signed out on your other devices."
		>
			<div className="max-w-lg">
				<ChangePasswordForm />
			</div>
		</ListCard>
	);
}
