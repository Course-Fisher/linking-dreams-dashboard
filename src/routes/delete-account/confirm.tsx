import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircleIcon, CheckCircle2Icon } from "lucide-react";
import { useState } from "react";
import * as z from "zod";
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
import { Spinner } from "#/components/ui/spinner";
import { axiosInstance } from "#/lib/api-client";

const searchSchema = z.object({
	token: z.string().optional(),
});

export const Route = createFileRoute("/delete-account/confirm")({
	validateSearch: (search) => searchSchema.parse(search),
	component: ConfirmDeleteAccountPage,
});

type Status = "idle" | "submitting" | "deleted" | "anonymized" | "error";

function ConfirmDeleteAccountPage() {
	const { token } = Route.useSearch();
	const [status, setStatus] = useState<Status>("idle");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const handleConfirm = async () => {
		if (!token) return;
		setStatus("submitting");
		try {
			const { data } = await axiosInstance.post<{
				deleted: boolean;
				anonymized: boolean;
			}>("/account-deletion/confirm", { token });
			setStatus(data.deleted ? "deleted" : "anonymized");
		} catch (error) {
			const message =
				(error as { response?: { data?: { message?: string } } }).response?.data
					?.message ?? "This link is invalid or has expired.";
			setErrorMessage(message);
			setStatus("error");
		}
	};

	return (
		<PublicPageLayout className="max-w-md">
			<Card>
				<CardHeader>
					<CardTitle className="text-base">Delete my account</CardTitle>
					{status === "idle" && (
						<CardDescription>
							This will permanently delete your account and personal data. This
							cannot be undone.
						</CardDescription>
					)}
				</CardHeader>
				<CardContent>
					{!token ? (
						<Alert variant="destructive">
							<AlertCircleIcon />
							<AlertTitle>Missing confirmation link</AlertTitle>
							<AlertDescription>
								Open this page from the link in your confirmation email.
							</AlertDescription>
						</Alert>
					) : status === "idle" || status === "submitting" ? (
						<Button
							variant="destructive"
							className="w-full"
							disabled={status === "submitting"}
							onClick={handleConfirm}
						>
							{status === "submitting" && <Spinner />}
							Yes, permanently delete my account
						</Button>
					) : status === "error" ? (
						<Alert variant="destructive">
							<AlertCircleIcon />
							<AlertTitle>Couldn't delete your account</AlertTitle>
							<AlertDescription>{errorMessage}</AlertDescription>
						</Alert>
					) : (
						<div>
							<Alert>
								<CheckCircle2Icon />
								<AlertTitle>Account deleted</AlertTitle>
								<AlertDescription>
									{status === "deleted"
										? "Your account and personal data have been permanently deleted."
										: "Your account has been deactivated and your personal data removed. Course purchase records were kept, without your personal information, for accounting purposes."}
								</AlertDescription>
							</Alert>
							<Link
								to="/"
								className="mt-4 inline-block text-sm text-primary underline-offset-4 hover:underline"
							>
								Back to Coursefisher
							</Link>
						</div>
					)}
				</CardContent>
			</Card>
		</PublicPageLayout>
	);
}
