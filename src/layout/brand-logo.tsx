import { useTranslation } from "#/lib/i18n";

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
	const { t } = useTranslation();

	return (
		<>
			<div className="flex aspect-square size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg">
				<img
					src="/favicon.svg"
					alt=""
					aria-hidden="true"
					className="size-full object-contain"
				/>
			</div>
			<div className="grid flex-1 text-left leading-tight">
				<span className="truncate font-heading text-sm font-bold tracking-tight">
					Course<span className="text-sidebar-primary">fisher</span>
				</span>
				<span className="truncate text-[11px] text-sidebar-foreground/60">
					{t("brand.tagline")}
				</span>
			</div>
		</>
	);
}
