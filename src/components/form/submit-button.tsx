import type { ReactNode } from "react";

import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";
import { useFormContext } from "./contexts";

interface SubmitButtonProps {
	children: ReactNode;
	/** External pending state (e.g. a mutation that runs after submit). */
	isPending?: boolean;
	/** Disable until the user actually edits the form. */
	requireDirty?: boolean;
	variant?: React.ComponentProps<typeof Button>["variant"];
	size?: React.ComponentProps<typeof Button>["size"];
	className?: string;
	formId?: string;
}

export function SubmitButton({
	children,
	isPending,
	requireDirty,
	variant,
	size,
	className,
	formId,
}: SubmitButtonProps) {
	const form = useFormContext();

	return (
		<form.Subscribe
			selector={(state) => ({
				isSubmitting: state.isSubmitting,
				canSubmit: state.canSubmit,
				isDirty: state.isDirty,
			})}
		>
			{({ isSubmitting, canSubmit, isDirty }) => {
				const busy = isSubmitting || !!isPending;
				return (
					<Button
						type="submit"
						form={formId}
						variant={variant}
						size={size}
						className={cn(className)}
						disabled={busy || !canSubmit || (requireDirty && !isDirty)}
					>
						{busy && <Spinner data-icon="inline-start" />}
						{children}
					</Button>
				);
			}}
		</form.Subscribe>
	);
}
