import { BookIcon } from "lucide-react";

export function BrandLogo() {
	return (
		<div className="flex items-center gap-2.5">
			<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
				<BookIcon className="size-4" />
			</div>
			<span className="font-semibold text-sm tracking-tight">
				Linking Dreams
			</span>
		</div>
	);
}
