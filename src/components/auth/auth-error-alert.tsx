import { AlertCircleIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { cn } from "#/lib/utils";

export function AuthErrorAlert({
	title,
	message,
	className,
}: {
	title: string;
	message: string;
	className?: string;
}) {
	return (
		<Alert variant="destructive" className={cn("mb-6", className)}>
			<AlertCircleIcon />
			<AlertTitle>{title}</AlertTitle>
			<AlertDescription>{message}</AlertDescription>
		</Alert>
	);
}
