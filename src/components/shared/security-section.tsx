import { ChangePasswordForm } from "#/components/shared/change-password-form";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";

export function SecuritySection() {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Password</CardTitle>
				<CardDescription>
					Change your account password. Other active sessions will be signed out.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="max-w-md">
					<ChangePasswordForm />
				</div>
			</CardContent>
		</Card>
	);
}
