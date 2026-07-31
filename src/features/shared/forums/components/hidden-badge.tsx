import { EyeOffIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";

export function HiddenBadge({ reason }: { reason?: string | null }) {
	return (
		<Badge variant="danger" title={reason ?? undefined}>
			<EyeOffIcon />
			Hidden by a moderator
		</Badge>
	);
}
