import { EyeIcon, LogOutIcon, SquarePenIcon } from "lucide-react";
import {
	AuthBrandPanel,
	AuthFormPanel,
} from "#/components/auth/auth-split-layout";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { ReviewPendingArt } from "#/features/instructor/onboarding/components/onboarding-illustrations";
import { SplitNegotiationCard } from "#/features/instructor/onboarding/components/split-negotiation-card";
import type { IInstructorProfile } from "#/features/instructor/onboarding/types";
import { SubmittedProfilePreview } from "./submitted-profile-preview";

export function AwaitingReviewState({
	profile,
	onSignOut,
	onEdit,
}: {
	profile: IInstructorProfile;
	onSignOut: () => void;
	/** Switches back to the onboarding form to edit the pending submission. */
	onEdit: () => void;
}) {
	return (
		<div className="flex min-h-svh">
			<AuthBrandPanel />
			<AuthFormPanel contentClassName="max-w-md">
				<div className="mb-2 flex justify-end">
					<Button variant="ghost" size="sm" onClick={onSignOut}>
						<LogOutIcon data-icon="inline-start" />
						Sign out
					</Button>
				</div>

				<div className="flex flex-col items-center gap-6 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-500">
					<ReviewPendingArt />
					<div className="space-y-2">
						<h1 className="text-2xl font-semibold tracking-tight">
							Application submitted!
						</h1>
						<p className="text-sm text-muted-foreground leading-relaxed">
							Your profile is under review. We typically respond within 1–3
							business days.
						</p>
					</div>
					<Badge variant="secondary" className="px-4 py-1.5">
						Pending Review
					</Badge>

					<div className="flex flex-wrap justify-center gap-2">
						<Dialog>
							<DialogTrigger asChild>
								<Button variant="outline" size="sm">
									<EyeIcon className="size-4" />
									Preview submission
								</Button>
							</DialogTrigger>
							<DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
								<DialogHeader>
									<DialogTitle>Your submission</DialogTitle>
									<DialogDescription>
										This is the information currently under review.
									</DialogDescription>
								</DialogHeader>
								<SubmittedProfilePreview profile={profile} />
							</DialogContent>
						</Dialog>

						<Button variant="outline" size="sm" onClick={onEdit}>
							<SquarePenIcon className="size-4" />
							Edit submission
						</Button>
					</div>

					<div className="w-full rounded-xl border bg-muted/30 p-5 text-left text-sm">
						<p className="mb-3 font-medium text-sm">What happens next?</p>
						<ol className="space-y-2 text-muted-foreground list-decimal list-inside">
							<li>Our team reviews your profile and documents</li>
							<li>You negotiate a revenue split with the admin</li>
							<li>Once both are approved, you can start creating courses</li>
						</ol>
					</div>

					<SplitNegotiationCard />
				</div>
			</AuthFormPanel>
		</div>
	);
}
