import { cn } from "#/lib/utils";

type ArtProps = { className?: string };

const baseClass = "h-auto w-40 text-primary";

export function NotificationsEmptyArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 200 150"
			fill="none"
			aria-hidden="true"
			className={cn(baseClass, className)}
		>
			<title>No notifications</title>
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite]">
				<path
					d="M100 34a30 30 0 0130 30v18l10 16a4 4 0 01-3.5 6H63.5a4 4 0 01-3.5-6l10-16V64a30 30 0 0130-30z"
					className="fill-muted/40 stroke-muted-foreground/25"
					strokeWidth="2"
					strokeLinejoin="round"
				/>
				<path
					d="M90 110a10 10 0 0020 0z"
					className="fill-primary/15 stroke-primary/40"
					strokeWidth="2"
					strokeLinejoin="round"
				/>
				<circle cx="100" cy="30" r="5" className="fill-primary" />
			</g>
			<g
				className="fill-none stroke-primary/50 motion-safe:animate-pulse [animation-duration:2.4s]"
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<path d="M138 44h12l-12 12h12" />
				<path d="M156 30h8l-8 8h8" />
			</g>
		</svg>
	);
}
