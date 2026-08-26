import { LogOutIcon, MessagesSquareIcon, SquarePenIcon } from "lucide-react";
import { AuthBrandPanel } from "#/components/auth/auth-split-layout";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "#/components/ui/drawer";
import { ReviewPendingArt } from "#/features/instructor/onboarding/components/onboarding-illustrations";
import { VerificationThread } from "#/features/shared/instructor-review/components/verification-thread";

export function AwaitingReviewState({
	onSignOut,
	onEdit,
}: {
	onSignOut: () => void;
	onEdit: () => void;
}) {
	return (
		<div className="flex min-h-svh">
			<AuthBrandPanel />
			<div className="flex min-h-svh flex-1 flex-col">
				<header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b bg-background px-4 py-3 sm:px-6">
					<span className="text-sm font-medium text-muted-foreground">
						Application under review
					</span>
					<Button
						variant="ghost"
						className="h-10 px-3 sm:h-9"
						onClick={onSignOut}
					>
						<LogOutIcon data-icon="inline-start" />
						Sign out
					</Button>
				</header>

				<div className="flex flex-1 items-center justify-center p-4 sm:p-8">
					<div className="flex w-full max-w-md flex-col items-center gap-6 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-500">
						<div className="hidden lg:block">
							<ReviewPendingArt />
						</div>
						<div className="flex flex-col gap-2">
							<h1 className="text-2xl font-bold tracking-tight">
								Application submitted
							</h1>
							<p className="text-sm leading-relaxed text-muted-foreground">
								Your profile is under review. We typically respond within 1-3
								business days.
							</p>
						</div>
						<Badge variant="secondary" className="px-4 py-1.5">
							Pending review
						</Badge>

						<div className="flex flex-wrap justify-center gap-2">
							<Button variant="outline" size="sm" onClick={onEdit}>
								<SquarePenIcon data-icon="inline-start" />
								Edit submission
							</Button>

							<Drawer>
								<DrawerTrigger asChild>
									<Button variant="outline" size="sm">
										<MessagesSquareIcon data-icon="inline-start" />
										Message your reviewer
									</Button>
								</DrawerTrigger>
								<DrawerContent>
									<DrawerHeader>
										<DrawerTitle>Conversation with your reviewer</DrawerTitle>
										<DrawerDescription>
											Ask a question, or reply to what the reviewer has asked
											for.
										</DrawerDescription>
									</DrawerHeader>
									<div className="overflow-y-auto px-4 pb-6">
										<VerificationThread viewerRole="instructor" />
									</div>
								</DrawerContent>
							</Drawer>
						</div>

						<div className="w-full rounded-lg border bg-muted/30 p-5 text-left text-xs">
							<p className="mb-3 font-heading text-sm font-bold tracking-tight">
								What happens next?
							</p>
							<ol className="flex list-inside list-decimal flex-col gap-2 text-muted-foreground">
								<li>Our team reviews your profile and documents</li>
								<li>Once approved, you can start creating courses</li>
								<li>
									Each course is reviewed and its revenue split agreed with the
									admin before it publishes
								</li>
							</ol>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
