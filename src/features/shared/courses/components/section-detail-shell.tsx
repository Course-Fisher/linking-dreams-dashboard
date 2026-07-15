import { ArrowLeftIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "#/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { cn } from "#/lib/utils";

interface SectionDetailShellProps {
	title: string;
	description?: string;
	isPublished: boolean;
	onBack: () => void;
	lessonsSlot: ReactNode;
	announcementsSlot: ReactNode;
	resourcesSlot: ReactNode;
}

/**
 * Drill-down view for a single curriculum section: a back arrow to return to
 * the section list, and its Lessons/Announcements/Resources scoped to just
 * this section. Shared by admin and instructor — each persona wraps this with
 * its own data-fetching for the three slots.
 */
export function SectionDetailShell({
	title,
	description,
	isPublished,
	onBack,
	lessonsSlot,
	announcementsSlot,
	resourcesSlot,
}: SectionDetailShellProps) {
	return (
		<div className="flex h-full min-h-0 flex-col gap-4">
			<div className="flex shrink-0 items-start gap-3">
				<Button
					type="button"
					variant="outline"
					size="icon"
					onClick={onBack}
					aria-label="Back to sections"
					className="shrink-0"
				>
					<ArrowLeftIcon />
				</Button>
				<div className="flex min-w-0 flex-col gap-1">
					<div className="flex items-center gap-2">
						<h2 className="truncate text-base font-semibold">{title}</h2>
						<span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
							<span
								className={cn(
									"size-1.5 rounded-full",
									isPublished ? "bg-emerald-500" : "bg-amber-500",
								)}
							/>
							{isPublished ? "Published" : "Draft"}
						</span>
					</div>
					{description && (
						<p className="line-clamp-2 text-sm text-muted-foreground">
							{description}
						</p>
					)}
				</div>
			</div>

			<Tabs defaultValue="lessons" className="min-h-0 flex-1">
				<TabsList className="shrink-0">
					<TabsTrigger value="lessons">Lessons</TabsTrigger>
					<TabsTrigger value="announcements">Announcements</TabsTrigger>
					<TabsTrigger value="resources">Resources</TabsTrigger>
				</TabsList>
				<TabsContent value="lessons" className="min-h-0">
					{lessonsSlot}
				</TabsContent>
				<TabsContent value="announcements" className="min-h-0">
					{announcementsSlot}
				</TabsContent>
				<TabsContent value="resources" className="min-h-0">
					{resourcesSlot}
				</TabsContent>
			</Tabs>
		</div>
	);
}
