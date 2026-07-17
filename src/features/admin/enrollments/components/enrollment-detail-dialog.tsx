import { BookOpenIcon, HashIcon, ReceiptIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";
import type { IEnrollment } from "../types";
import { enrollmentStatusVariant, transactionStatusVariant } from "../utils";

/** A label/value pair in the key-facts grid. Money and dates sit in a single
 * tabular-nums column so figures line up down the grid. */
function Fact({
	label,
	value,
	emphasis,
}: {
	label: string;
	value: ReactNode;
	emphasis?: boolean;
}) {
	return (
		<div className="flex flex-col gap-1">
			<dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
				{label}
			</dt>
			<dd
				className={cn(
					"font-semibold tabular-nums",
					emphasis ? "text-base" : "text-sm",
				)}
			>
				{value}
			</dd>
		</div>
	);
}

/** A single row inside the payment breakdown. `total` emphasises the settled
 * amount; the metadata rows (remarks, timestamps) sit in a tinted group. */
function LineItem({
	label,
	value,
	total,
}: {
	label: string;
	value: ReactNode;
	total?: boolean;
}) {
	return (
		<div className="flex items-start justify-between gap-4 px-4 py-2.5">
			<dt
				className={cn(
					"text-sm",
					total ? "font-medium text-foreground" : "text-muted-foreground",
				)}
			>
				{label}
			</dt>
			<dd
				className={cn(
					"text-right tabular-nums",
					total ? "text-base font-bold" : "text-sm font-medium",
				)}
			>
				{value}
			</dd>
		</div>
	);
}

interface EnrollmentDetailDialogProps {
	enrollment: IEnrollment;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function EnrollmentDetailDialog({
	enrollment,
	isOpen,
	onOpenChange,
}: EnrollmentDetailDialogProps) {
	const { student, course, transaction } = enrollment;
	const hasDiscount =
		transaction?.discountAmount != null &&
		Number(transaction.discountAmount) > 0;
	const hasOriginal =
		transaction?.originalAmount != null &&
		transaction.originalAmount !== transaction.amount;

	return (
		<ViewDialog
			title={student.name}
			description={student.email}
			open={isOpen}
			onOpenChange={onOpenChange}
			hideHeader
		>
			<div className="flex flex-col gap-6 py-2">
				{/* Identity */}
				<header className="flex items-start gap-4">
					<Avatar className="size-12">
						<AvatarFallback className="bg-primary/10 font-bold uppercase text-primary">
							{student.name.charAt(0)}
						</AvatarFallback>
					</Avatar>
					<div className="min-w-0 flex-1">
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0">
								<h2 className="truncate text-lg font-semibold leading-tight">
									{student.name}
								</h2>
								<p className="truncate text-sm text-muted-foreground">
									{student.email}
								</p>
							</div>
							<Badge
								variant={enrollmentStatusVariant(enrollment.status)}
								className="shrink-0 capitalize"
							>
								{enrollment.status}
							</Badge>
						</div>
						<div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
							{course?.title && (
								<span className="flex items-center gap-1.5 font-medium">
									<BookOpenIcon className="size-3.5 text-muted-foreground" />
									{course.title}
								</span>
							)}
							{enrollment.crn !== undefined && (
								<span className="flex items-center gap-1 text-muted-foreground">
									<HashIcon className="size-3.5" />
									CRN {enrollment.crn}
								</span>
							)}
						</div>
					</div>
				</header>

				{/* Key facts */}
				<dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-lg border bg-muted/30 p-4 sm:grid-cols-3">
					<Fact
						label="Price paid"
						value={formatMoney(enrollment.pricePaid)}
						emphasis
					/>
					<Fact
						label="Payment"
						value={
							transaction ? (
								<Badge
									variant={transactionStatusVariant(transaction.status)}
									className="capitalize"
								>
									{transaction.status}
								</Badge>
							) : (
								<span className="text-muted-foreground">No record</span>
							)
						}
					/>
					<Fact
						label="Enrolled"
						value={formatDateTime(enrollment.enrolledAt)}
					/>
					<Fact
						label="Completed"
						value={formatDateTime(enrollment.completedAt, "In progress")}
					/>
				</dl>

				{/* Payment breakdown */}
				<section className="flex flex-col gap-3">
					<h3 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
						<ReceiptIcon className="size-3.5" />
						Payment
					</h3>
					{transaction ? (
						<div className="overflow-hidden rounded-lg border">
							<dl className="divide-y">
								{hasOriginal && (
									<LineItem
										label="Original amount"
										value={formatMoney(transaction.originalAmount)}
									/>
								)}
								{hasDiscount && (
									<LineItem
										label="Discount"
										value={`−${formatMoney(transaction.discountAmount)}`}
									/>
								)}
								<LineItem
									label="Amount paid"
									value={formatMoney(transaction.amount)}
									total
								/>
							</dl>
							<dl className="divide-y border-t bg-muted/30">
								{transaction.remarks && (
									<LineItem
										label="Student remarks"
										value={transaction.remarks}
									/>
								)}
								{transaction.adminRemarks && (
									<LineItem
										label="Admin remarks"
										value={transaction.adminRemarks}
									/>
								)}
								<LineItem
									label="Reviewed"
									value={formatDateTime(transaction.reviewedAt)}
								/>
								<LineItem
									label="Created"
									value={formatDateTime(transaction.createdAt)}
								/>
							</dl>
						</div>
					) : (
						<p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
							No transaction record for this enrollment.
						</p>
					)}
				</section>
			</div>
		</ViewDialog>
	);
}
