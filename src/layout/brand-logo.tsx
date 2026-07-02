export function BrandMark({ className }: { className?: string }) {
	return (
		<svg
			viewBox="0 0 40 40"
			fill="none"
			aria-hidden="true"
			className={className}
		>
			<defs>
				<linearGradient id="ld-ember" x1="8" y1="6" x2="34" y2="36">
					<stop offset="0" stopColor="#fda4af" />
					<stop offset="0.45" stopColor="#ef4444" />
					<stop offset="1" stopColor="#7f1d1d" />
				</linearGradient>
				<radialGradient id="ld-glow" cx="0.5" cy="0.42" r="0.62">
					<stop offset="0" stopColor="#ef4444" stopOpacity="0.5" />
					<stop offset="0.6" stopColor="#b91c1c" stopOpacity="0.18" />
					<stop offset="1" stopColor="#450a0a" stopOpacity="0" />
				</radialGradient>
			</defs>

			{/* ambient ember glow */}
			<circle
				cx="20"
				cy="20"
				r="17"
				fill="url(#ld-glow)"
				className="animate-[logo-breathe_4s_ease-in-out_infinite] motion-reduce:animate-none"
			/>

			{/* interlinked rings — the "link" */}
			<circle
				cx="15"
				cy="23"
				r="7.2"
				stroke="url(#ld-ember)"
				strokeWidth="3.1"
			/>
			<circle
				cx="25"
				cy="16.5"
				r="7.2"
				stroke="url(#ld-ember)"
				strokeWidth="3.1"
			/>
			{/* over-pass arc so the rings read as interlocked */}
			<path
				d="M 18.4 17.8 A 7.2 7.2 0 0 0 18.05 21.1"
				stroke="#fecaca"
				strokeWidth="3.1"
				strokeLinecap="round"
			/>

			{/* rising spark — the "dream" */}
			<path
				d="M31.5 4.5 L32.7 7.4 L35.5 8.5 L32.7 9.6 L31.5 12.5 L30.3 9.6 L27.5 8.5 L30.3 7.4 Z"
				fill="#fff1f2"
				className="origin-center animate-[logo-spark_2.8s_ease-in-out_infinite] motion-reduce:animate-none"
				style={{ transformOrigin: "31.5px 8.5px" }}
			/>

			{/* orbiting ember */}
			<g
				className="animate-[logo-orbit_9s_linear_infinite] motion-reduce:animate-none"
				style={{ transformOrigin: "20px 20px" }}
			>
				<circle cx="20" cy="3.5" r="1.3" fill="#fca5a5" />
			</g>
		</svg>
	);
}

export function BrandLogo() {
	return (
		<>
			<div className="relative flex aspect-square size-8 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-[#30090c] via-[#4c0d12] to-[#160405] shadow-[0_4px_18px_-4px_rgba(220,38,38,0.55)] ring-1 ring-red-500/30 ring-inset">
				<BrandMark className="size-7" />
			</div>
			<div className="grid flex-1 text-left leading-tight">
				<span className="truncate font-heading font-bold text-[15px] tracking-tight">
					Linking <span className="text-red-400">Dreams</span>
				</span>
				<span className="truncate text-[10.5px] text-sidebar-foreground/55 tracking-wide">
					Nepal's Leading Education Platform
				</span>
			</div>
		</>
	);
}
