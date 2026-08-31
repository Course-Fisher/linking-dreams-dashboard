import { createFileRoute } from "@tanstack/react-router";
import { MailCheckIcon } from "lucide-react";
import { useState } from "react";
import { PublicPageLayout } from "#/components/legal/public-page-layout";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { axiosInstance } from "#/lib/api-client";

export const Route = createFileRoute("/delete-account/")({
	component: DeleteAccountPage,
});

function DeleteAccountPage() {
	const [email, setEmail] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [sent, setSent] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);
		try {
			await axiosInstance.post("/account-deletion/request", { email });
			setSent(true);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<PublicPageLayout className="max-w-md">
			<Card>
				<CardHeader>
					<CardTitle className="text-base">Delete my account</CardTitle>
					<CardDescription>
						Permanently delete your Coursefisher student account and personal
						data.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{sent ? (
						<Alert>
							<MailCheckIcon />
							<AlertTitle>Check your email</AlertTitle>
							<AlertDescription>
								If {email} matches a Coursefisher account, we've sent a link to
								confirm deletion. It expires in an hour and only works once.
							</AlertDescription>
						</Alert>
					) : (
						<form onSubmit={handleSubmit}>
							<p className="mb-4 text-sm text-muted-foreground">
								Enter the email address on your account. We'll send a link to
								confirm, this proves it's really you, no password needed.
							</p>
							<FieldGroup>
								<Field>
									<FieldLabel htmlFor="email">Email</FieldLabel>
									<Input
										id="email"
										type="email"
										autoComplete="email"
										required
										value={email}
										onChange={(e) => setEmail(e.target.value)}
									/>
								</Field>
								<Button
									type="submit"
									className="w-full"
									disabled={isSubmitting}
								>
									{isSubmitting && <Spinner />}
									Send confirmation link
								</Button>
							</FieldGroup>
						</form>
					)}
				</CardContent>
			</Card>
		</PublicPageLayout>
	);
}
