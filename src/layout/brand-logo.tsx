export function BrandMark({ className }: { className?: string }) {
	return (
		<svg
			viewBox="0 0 40 40"
			fill="none"
			aria-hidden="true"
			className={className}
		>
			<circle cx="15" cy="23" r="7.2" stroke="currentColor" strokeWidth="3.1" />
			<circle
				cx="25"
				cy="16.5"
				r="7.2"
				stroke="currentColor"
				strokeWidth="3.1"
			/>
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
			<img
				src="/favicon.svg"
				alt=""
				aria-hidden="true"
				className="hidden size-8 shrink-0 object-contain group-data-[collapsible=icon]:block"
			/>
			<img
				src="/logo.svg"
				alt="Linking Dreams"
				className="h-8 w-auto max-w-full object-contain group-data-[collapsible=icon]:hidden"
			/>
		</>
	);
}
