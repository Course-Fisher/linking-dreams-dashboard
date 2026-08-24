import type { ReactNode } from "react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { ImagePlaceholderArt } from "#/components/shared/empty-state-art";
import { Badge } from "#/components/ui/badge";
import type { IAdvertisement } from "#/features/shared/advertisements/types";
import { formatDateTime } from "#/lib/date";

function Fact({ label, value }: { label: string; value: ReactNode }) {
	return (
		<div className="flex min-w-0 flex-col gap-1">
			<dt className="text-xs text-muted-foreground">{label}</dt>
			<dd className="text-sm font-semibold">{value}</dd>
		</div>
	);
}

interface AdvertisementDetailDialogProps {
	advertisement: IAdvertisement;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function AdvertisementDetailDialog({
	advertisement,
	isOpen,
	onOpenChange,
}: AdvertisementDetailDialogProps) {
	return (
		<ViewDialog
			title={advertisement.title}
			open={isOpen}
			onOpenChange={onOpenChange}
			hideHeader
		>
			<div className="flex flex-col gap-6 py-2">
				<div className="overflow-hidden rounded-lg border bg-muted/30">
					{advertisement.imageUrl ? (
						<img
							src={advertisement.imageUrl}
							alt={advertisement.title}
							className="aspect-video w-full object-cover"
						/>
					) : (
						<div className="flex aspect-video w-full items-center justify-center">
							<ImagePlaceholderArt className="w-32" />
						</div>
					)}
				</div>

				<header className="flex items-start justify-between gap-3">
					<h2 className="text-lg font-semibold leading-tight">
						{advertisement.title}
					</h2>
					<Badge
						variant={advertisement.isPublished ? "default" : "secondary"}
						className="shrink-0"
					>
						{advertisement.isPublished ? "Published" : "Draft"}
					</Badge>
				</header>

				<dl className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-lg border bg-muted/30 p-4 min-[420px]:grid-cols-2 sm:grid-cols-3">
					<Fact
						label="Type"
						value={
							<Badge variant="outline" className="capitalize">
								{advertisement.type}
							</Badge>
						}
					/>
					<Fact
						label="Placement"
						value={
							<Badge variant="outline" className="capitalize">
								{advertisement.placement}
							</Badge>
						}
					/>
					<Fact label="Screen" value={advertisement.screen || "Any"} />
					<Fact
						label="Link"
						value={
							advertisement.linkUrl ? (
								<a
									href={advertisement.linkUrl}
									target="_blank"
									rel="noreferrer"
									className="text-primary hover:underline"
								>
									{advertisement.linkUrl}
								</a>
							) : (
								<span className="text-muted-foreground">-</span>
							)
						}
					/>
					<Fact
						label="Created"
						value={formatDateTime(advertisement.createdAt)}
					/>
					<Fact
						label="Updated"
						value={formatDateTime(advertisement.updatedAt)}
					/>
				</dl>
			</div>
		</ViewDialog>
	);
}
