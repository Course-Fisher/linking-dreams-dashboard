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
import type { IInstructorProfile } from "#/features/instructor/onboarding/types";
import { VerificationThread } from "#/features/shared/instructor-review/components/verification-thread";
import { SubmittedProfilePreview } from "./submitted-profile-preview";

export function AwaitingReviewState({
	profile,
	onSignOut,
	onEdit,
}: {
	profile: IInstructorProfile;
	onSignOut: () => void;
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
					<div className="flex flex-col gap-2">
						<h1 className="text-2xl font-bold tracking-tight">
							Application submitted!
						</h1>
						<p className="text-sm text-muted-foreground leading-relaxed">
							Your profile is under review. We typically respond within 1-3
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

					<div className="flex w-full flex-col gap-2 text-left">
						<p className="font-heading text-sm font-bold tracking-tight">
							Conversation with your reviewer
						</p>
						<VerificationThread viewerRole="instructor" />
					</div>

					<div className="w-full rounded-lg border bg-muted/30 p-5 text-left text-xs">
						<p className="mb-3 font-heading text-sm font-bold tracking-tight">
							What happens next?
						</p>
						<ol className="flex flex-col gap-2 list-inside list-decimal text-muted-foreground">
							<li>Our team reviews your profile and documents</li>
							<li>Once approved, you can start creating courses</li>
							<li>
								Each course is reviewed and its revenue split agreed with the
								admin before it publishes
							</li>
						</ol>
					</div>
				</div>
			</AuthFormPanel>
		</div>
	);
}
