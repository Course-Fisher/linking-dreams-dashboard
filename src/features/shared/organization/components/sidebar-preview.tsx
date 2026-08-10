import { PanelLeftIcon } from "lucide-react";
import { useTranslation } from "#/lib/i18n";
import { cn } from "#/lib/utils";
import { type PermissionValue, sidebarPreview } from "../permission-toggles";

export function SidebarPreview({
	permission,
	className,
}: {
	permission: PermissionValue;
	className?: string;
}) {
	const { t } = useTranslation();
	const items = sidebarPreview(permission);

	return (
		<div className={cn("flex flex-col gap-2", className)}>
			<span className="flex items-center gap-1.5 font-medium text-muted-foreground text-xs uppercase tracking-wide">
				<PanelLeftIcon className="size-3.5" />
				Their sidebar
			</span>

			<div className="overflow-hidden rounded-lg border bg-muted/30 p-2">
				{items.length === 0 ? (
					<p className="px-1 py-3 text-center text-muted-foreground text-xs">
						Nothing yet, this role would sign in to an empty dashboard.
					</p>
				) : (
					<ul className="flex flex-col gap-0.5">
						{items.map((item) => (
							<li
								key={item.resource}
								className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm"
							>
								<span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4">
									{item.icon}
								</span>
								<span className="truncate">
									{item.titleKey ? t(item.titleKey) : item.resource}
								</span>
							</li>
						))}
					</ul>
				)}
			</div>

			<span className="text-muted-foreground text-xs">
				{items.length} nav {items.length === 1 ? "item" : "items"}
			</span>
		</div>
	);
}
