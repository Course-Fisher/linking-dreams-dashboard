import { LockIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { FieldGroup, FieldSeparator } from "#/components/ui/field";
import { formatDateTime } from "#/lib/date";

export interface ICoursePricing {
	isFree?: boolean;
	price?: number | string | null;
	discountedPrice?: number | string | null;
	discountStartsAt?: string | null;
	discountEndsAt?: string | null;
}

export interface ICoursePricingPayload {
	isFree: boolean;
	price: number;
	discountedPrice: number;
	discountStartsAt: string | null;
	discountEndsAt: string | null;
}

const schema = z
	.object({
		isFree: z.boolean(),
		price: z.union([z.number().min(0), z.undefined()]),
		hasDiscount: z.boolean(),
		discountedPrice: z.union([z.number().min(0), z.undefined()]),
		discountStartsAt: z.string(),
		discountEndsAt: z.string(),
	})
	.refine((v) => v.isFree || (v.price ?? 0) > 0, {
		message: "Set a price greater than 0 for a paid course.",
		path: ["price"],
	})
	.refine((v) => v.isFree || !v.hasDiscount || (v.discountedPrice ?? 0) > 0, {
		message: "Enter a discounted price, or turn the discount off.",
		path: ["discountedPrice"],
	})
	.refine(
		(v) =>
			v.isFree ||
			!v.hasDiscount ||
			!v.discountedPrice ||
			v.discountedPrice < (v.price ?? 0),
		{
			message: "Discounted price must be less than the price.",
			path: ["discountedPrice"],
		},
	)
	.refine(
		(v) => {
			if (v.isFree || !v.hasDiscount) return true;
			if (!v.discountStartsAt || !v.discountEndsAt) return true;
			return (
				new Date(v.discountEndsAt).getTime() >
				new Date(v.discountStartsAt).getTime()
			);
		},
		{
			message: "The discount must end after it starts.",
			path: ["discountEndsAt"],
		},
	);

function windowStatus(startsAt: string, endsAt: string) {
	const now = Date.now();
	if (endsAt && new Date(endsAt).getTime() <= now) {
		return {
			tone: "warning" as const,
			text: `This discount expired on ${formatDateTime(endsAt)}, students pay the full price.`,
		};
	}
	if (startsAt && new Date(startsAt).getTime() > now) {
		return {
			tone: "muted" as const,
			text: `Scheduled, the discount starts on ${formatDateTime(startsAt)}.`,
		};
	}
	if (endsAt) {
		return {
			tone: "muted" as const,
			text: `Running now, until ${formatDateTime(endsAt)}.`,
		};
	}
	return {
		tone: "muted" as const,
		text: "Running now, with no end date.",
	};
}

export function CoursePricingForm({
	course,
	locked,
	lockedReason,
	isPending,
	formId,
	onSubmit,
}: {
	course: ICoursePricing;
	locked: boolean;
	lockedReason?: string;
	isPending: boolean;
	formId: string;
	onSubmit: (data: ICoursePricingPayload) => void;
}) {
	const form = useAppForm({
		defaultValues: {
			isFree: course.isFree ?? false,
			price: Number(course.price) || undefined,
			hasDiscount: Number(course.discountedPrice) > 0,
			discountedPrice: Number(course.discountedPrice) || undefined,
			discountStartsAt: course.discountStartsAt ?? "",
			discountEndsAt: course.discountEndsAt ?? "",
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			if (value.isFree) {
				onSubmit({
					isFree: true,
					price: 0,
					discountedPrice: 0,
					discountStartsAt: null,
					discountEndsAt: null,
				});
				return;
			}
			onSubmit({
				isFree: false,
				price: value.price ?? 0,
				discountedPrice: value.hasDiscount ? (value.discountedPrice ?? 0) : 0,
				discountStartsAt: value.hasDiscount
					? value.discountStartsAt || null
					: null,
				discountEndsAt: value.hasDiscount ? value.discountEndsAt || null : null,
			});
		},
	});

	return (
		<form
			id={formId}
			className="flex flex-col gap-4"
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
		>
			<ListCard
				title="Pricing"
				description="Set whether this course is free or paid, and run an optional discount."
			>
				<FieldGroup>
					{locked && (
						<Alert variant="warning">
							<LockIcon />
							<AlertTitle>Pricing is locked</AlertTitle>
							<AlertDescription>
								{lockedReason ??
									"This course is published. Unpublish it to change its price."}
							</AlertDescription>
						</Alert>
					)}

					<form.AppField name="isFree">
						{(field) => (
							<field.SwitchField
								title="Free course"
								description="Students can enroll without payment"
								disabled={locked}
							/>
						)}
					</form.AppField>

					<form.Subscribe selector={(state) => state.values.isFree}>
						{(isFree) =>
							!isFree && (
								<>
									<div className="grid gap-4 sm:grid-cols-2">
										<form.AppField name="price">
											{(field) => (
												<field.NumberField
													label="Price"
													min={0}
													description="What a student pays without any discount."
													disabled={locked}
												/>
											)}
										</form.AppField>
									</div>

									<FieldSeparator />

									<form.AppField name="hasDiscount">
										{(field) => (
											<field.SwitchField
												title="Offer a discount"
												description="Run a promotional price, for a limited time if you want."
												disabled={locked}
											/>
										)}
									</form.AppField>

									<form.Subscribe
										selector={(state) => state.values.hasDiscount}
									>
										{(hasDiscount) =>
											hasDiscount && (
												<div className="flex flex-col gap-4">
													<div className="grid gap-4 sm:grid-cols-2">
														<form.AppField name="discountedPrice">
															{(field) => (
																<field.NumberField
																	label="Discounted price"
																	min={0}
																	description="Must be lower than the price."
																	disabled={locked}
																/>
															)}
														</form.AppField>
													</div>

													<div className="grid gap-4 sm:grid-cols-2">
														<form.AppField name="discountStartsAt">
															{(field) => (
																<field.DateTimeField
																	label="Starts"
																	placeholder="Immediately"
																	description="Leave empty to start right away."
																	clearable
																	disabled={locked}
																/>
															)}
														</form.AppField>

														<form.AppField name="discountEndsAt">
															{(field) => (
																<field.DateTimeField
																	label="Ends"
																	placeholder="No end date"
																	description="Leave empty to run indefinitely."
																	clearable
																	disabled={locked}
																/>
															)}
														</form.AppField>
													</div>

													<form.Subscribe
														selector={(state) => [
															state.values.discountStartsAt,
															state.values.discountEndsAt,
														]}
													>
														{([startsAt, endsAt]) => {
															const status = windowStatus(startsAt, endsAt);
															return status.tone === "warning" ? (
																<Alert variant="warning">
																	<AlertDescription>
																		{status.text}
																	</AlertDescription>
																</Alert>
															) : (
																<p className="text-sm text-muted-foreground">
																	{status.text}
																</p>
															);
														}}
													</form.Subscribe>
												</div>
											)
										}
									</form.Subscribe>
								</>
							)
						}
					</form.Subscribe>
				</FieldGroup>
			</ListCard>

			{!locked && (
				<div className="flex justify-end">
					<form.AppForm>
						<form.SubmitButton formId={formId} isPending={isPending}>
							Save
						</form.SubmitButton>
					</form.AppForm>
				</div>
			)}
		</form>
	);
}
