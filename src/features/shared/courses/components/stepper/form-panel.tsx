import { CircleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Alert, AlertDescription } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";

interface FormPanelProps {
	art?: (props: { className?: string }) => ReactNode;
	eyebrow?: string;
	title: string;
	description?: string;
	children: ReactNode;
	submitLabel: string;
	pendingLabel?: string;
	isPending: boolean;
	canSubmit?: boolean;
	blockedReason?: string | null;
	onSubmit: () => void;
	onCancel?: () => void;
	cancelLabel?: string;
	className?: string;
}

export function FormPanel({
	art: Art,
	eyebrow,
	title,
	description,
	children,
	submitLabel,
	pendingLabel = "Saving…",
	isPending,
	canSubmit = true,
	blockedReason,
	onSubmit,
	onCancel,
	cancelLabel = "Cancel",
	className,
}: FormPanelProps) {
	return (
		<div
			className={cn(
				"-m-4 flex h-140 flex-col overflow-hidden rounded-xl",
				className,
			)}
		>
			{blockedReason && (
				<div className="border-b bg-warning-soft px-5 py-3 sm:px-8">
					<Alert variant="warning" className="border-none bg-transparent p-0">
						<CircleAlertIcon />
						<AlertDescription>{blockedReason}</AlertDescription>
					</Alert>
				</div>
			)}

			<div className="grid min-h-0 flex-1 lg:grid-cols-2">
				{Art && (
					<div className="relative hidden items-center justify-center overflow-hidden border-r bg-muted/30 p-8 lg:flex">
						<Art />
					</div>
				)}

				<form
					className="flex min-h-0 flex-col justify-between"
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						if (canSubmit && !isPending) onSubmit();
					}}
				>
					<div className="flex-1 overflow-x-hidden overflow-y-auto p-4 pb-0 sm:p-8 sm:pb-0">
						{eyebrow && (
							<span className="text-xs text-muted-foreground">{eyebrow}</span>
						)}
						<h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
							{title}
						</h2>
						{description && (
							<p className="mt-2 text-sm leading-relaxed text-muted-foreground">
								{description}
							</p>
						)}

						<div className="mt-6 flex flex-col gap-4 pb-4">{children}</div>
					</div>

					<div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t bg-background px-4 py-3 sm:px-8">
						<Button
							type="button"
							variant="ghost"
							onClick={() => onCancel?.()}
							disabled={isPending}
							className="h-10 px-4 sm:h-9"
						>
							{cancelLabel}
						</Button>

						<Button
							type="submit"
							disabled={!canSubmit || isPending}
							className="h-10 min-w-32 px-4 sm:h-9"
						>
							{isPending ? (
								<>
									<Spinner />
									{pendingLabel}
								</>
							) : (
								submitLabel
							)}
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
}
