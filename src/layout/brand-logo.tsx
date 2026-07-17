export function BrandMark({ className }: { className?: string }) {
	// Static, single-colour mark (inherits `currentColor`) so it themes with the
	// brand token and stays crisp. Two interlinked rings read as the "link"; the
	// small four-point spark is the "dream". No animation — a logo shouldn't move
	// on its own.
	return (
		<svg
			viewBox="0 0 40 40"
			fill="none"
			aria-hidden="true"
			className={className}
		>
			{/* interlinked rings — the "link" */}
			<circle cx="15" cy="23" r="7.2" stroke="currentColor" strokeWidth="3.1" />
			<circle
				cx="25"
				cy="16.5"
				r="7.2"
				stroke="currentColor"
				strokeWidth="3.1"
			/>
			{/* rising spark — the "dream" */}
			<path
				d="M31.5 4.5 L32.7 7.4 L35.5 8.5 L32.7 9.6 L31.5 12.5 L30.3 9.6 L27.5 8.5 L30.3 7.4 Z"
				fill="currentColor"
			/>
		</svg>
	);
}

export function BrandLogo() {
	return (
		<>
			<div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
				<BrandMark className="size-5" />
			</div>
			<div className="grid flex-1 text-left leading-tight">
				<span className="truncate font-heading text-sm font-bold tracking-tight">
					Linking <span className="text-sidebar-primary">Dreams</span>
				</span>
				<span className="truncate text-[11px] text-sidebar-foreground/60">
					Nepal's Leading Education Platform
				</span>
			</div>
		</>
	);
}
