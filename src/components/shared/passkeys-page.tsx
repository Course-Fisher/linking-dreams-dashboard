import { PasskeysCard } from "#/components/shared/passkeys-card";
import { ScrollArea } from "#/components/ui/scroll-area";

/**
 * Standalone Passkeys page, shared by the admin and instructor personas. Uses
 * the same page shell as the profile page (a full-height scroll area stacking
 * cards) so the two read as one settings surface.
 */
export function PasskeysPage() {
	return (
		<div className="flex h-full min-h-0 flex-1 flex-col py-4">
			<ScrollArea className="h-full">
				<div className="flex flex-col gap-4 pr-4">
					<PasskeysCard />
				</div>
			</ScrollArea>
		</div>
	);
}
