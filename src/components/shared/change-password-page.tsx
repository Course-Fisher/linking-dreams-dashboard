import { ChangePasswordForm } from "#/components/shared/change-password-form";
import { ListCard } from "#/components/shared/list-card";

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
