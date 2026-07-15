import { useState } from "react";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";
import { cn } from "#/lib/utils";

interface GoogleSignInButtonProps {
	onError?: (message: string) => void;
	callbackURL?: string;
	className?: string;
}

export function GoogleSignInButton({
	onError,
	callbackURL,
	className,
}: GoogleSignInButtonProps) {
	const [isPending, setIsPending] = useState(false);
	const isLastUsed = authClient.isLastUsedLoginMethod("google");

	const handleClick = async () => {
		setIsPending(true);
		// Better Auth's server issues the final redirect itself, so a relative
		// callbackURL resolves against the backend's own origin, not this page's.
		const toAbsolute = (path: string) =>
			path.startsWith("http") ? path : `${window.location.origin}${path}`;
		const { error } = await authClient.signIn.social({
			provider: "google",
			callbackURL: toAbsolute(callbackURL ?? "/login"),
			newUserCallbackURL: toAbsolute("/onboarding"),
		});
		setIsPending(false);

		if (error) {
			onError?.(error.message ?? "Could not sign in with Google");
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
			<GoogleIcon data-icon="inline-start" />
			Continue with Google
			{isLastUsed && (
				<span className="ml-auto text-xs text-muted-foreground">
					Last used
				</span>
			)}
		</Button>
	);
}

function GoogleIcon(props: React.ComponentProps<"svg">) {
	return (
		<svg viewBox="0 0 24 24" width="16" height="16" {...props}>
			<path
				fill="#4285F4"
				d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.57-5.17 3.57-8.81Z"
			/>
			<path
				fill="#34A853"
				d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.88-3c-1.08.72-2.46 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96h-4v3.11A12 12 0 0 0 12 24Z"
			/>
			<path
				fill="#FBBC05"
				d="M5.27 14.27a7.2 7.2 0 0 1 0-4.54v-3.11h-4a12 12 0 0 0 0 10.76l4-3.11Z"
			/>
			<path
				fill="#EA4335"
				d="M12 4.75c1.76 0 3.35.6 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4 3.11C6.22 6.86 8.87 4.75 12 4.75Z"
			/>
		</svg>
	);
}
