import { FingerprintIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";
import { cn } from "#/lib/utils";

interface PasskeySignInButtonProps {
	onError?: (message: string) => void;
	className?: string;
}

export function PasskeySignInButton({
	onError,
	className,
}: PasskeySignInButtonProps) {
	const [isPending, setIsPending] = useState(false);

	const handleClick = async () => {
		setIsPending(true);
		const result = await authClient.signIn.passkey();
		setIsPending(false);

		if (result?.error) {
			onError?.(result.error.message ?? "Could not sign in with passkey");
		}
	};

	return (
		<Button
			type="button"
			variant="outline"
			className={cn("w-full", className)}
			onClick={handleClick}
			disabled={isPending}
		>
			<FingerprintIcon data-icon="inline-start" /> Sign in with a passkey
		</Button>
	);
}
