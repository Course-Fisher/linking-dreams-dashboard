import { InfoIcon } from "lucide-react";
import { Alert, AlertDescription } from "#/components/ui/alert";
import { cn } from "#/lib/utils";

export function UnsavedHint({ className }: { className?: string }) {
	return (
		<Alert variant="info" className={cn("shrink-0", className)}>
			<InfoIcon />
			<AlertDescription>
				Changes on this tab only take effect once you save.
			</AlertDescription>
		</Alert>
	);
}
