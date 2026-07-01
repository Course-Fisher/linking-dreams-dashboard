import type { ReactNode } from "react";
import { Badge } from "#/components/ui/badge";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Separator } from "#/components/ui/separator";
import type { IEnrollment } from "../types";
import {
	enrollmentStatusVariant,
	formatDateTime,
	formatMoney,
	transactionStatusVariant,
} from "../utils";

function Row({ label, value }: { label: string; value: ReactNode }) {
	return (
		<div className="flex items-start justify-between gap-4 text-sm">
			<span className="shrink-0 text-muted-foreground">{label}</span>
			<span className="text-right font-medium break-words">{value}</span>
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
	const transaction = enrollment.transaction;

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>{enrollment.student.name}</DialogTitle>
					<DialogDescription>{enrollment.student.email}</DialogDescription>
				</DialogHeader>

				<div className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto">
					<section className="flex flex-col gap-2">
						<h3 className="text-sm font-semibold">Enrollment</h3>
						{enrollment.course?.title && (
							<Row label="Course" value={enrollment.course.title} />
						)}
						<Row
							label="Status"
							value={
								<Badge
									variant={enrollmentStatusVariant(enrollment.status)}
									className="capitalize"
								>
									{enrollment.status}
								</Badge>
							}
						/>
						<Row label="Price paid" value={formatMoney(enrollment.pricePaid)} />
						<Row
							label="Enrolled"
							value={formatDateTime(enrollment.enrolledAt)}
						/>
						<Row
							label="Completed"
							value={formatDateTime(enrollment.completedAt)}
						/>
					</section>

					<Separator />

					<section className="flex flex-col gap-2">
						<h3 className="text-sm font-semibold">Transaction</h3>
						{transaction ? (
							<>
								{transaction.originalAmount &&
									transaction.originalAmount !== transaction.amount && (
										<Row
											label="Original amount"
											value={formatMoney(transaction.originalAmount)}
										/>
									)}
								{transaction.discountAmount &&
									Number(transaction.discountAmount) > 0 && (
										<Row
											label="Discount"
											value={`-${formatMoney(transaction.discountAmount)}`}
										/>
									)}
								<Row
									label="Amount paid"
									value={formatMoney(transaction.amount)}
								/>
								<Row
									label="Status"
									value={
										<Badge
											variant={transactionStatusVariant(transaction.status)}
											className="capitalize"
										>
											{transaction.status}
										</Badge>
									}
								/>
								{transaction.remarks && (
									<Row label="Student remarks" value={transaction.remarks} />
								)}
								{transaction.adminRemarks && (
									<Row label="Admin remarks" value={transaction.adminRemarks} />
								)}
								<Row
									label="Reviewed"
									value={formatDateTime(transaction.reviewedAt)}
								/>
								<Row
									label="Created"
									value={formatDateTime(transaction.createdAt)}
								/>
								{transaction.image && (
									<a
										href={transaction.image}
										target="_blank"
										rel="noopener noreferrer"
										className="mt-1 block"
									>
										<img
											src={transaction.image}
											alt="Payment proof"
											className="max-h-48 w-full rounded-md border object-contain"
										/>
									</a>
								)}
							</>
						) : (
							<p className="text-sm text-muted-foreground">
								No transaction record for this enrollment.
							</p>
						)}
					</section>
				</div>
			</DialogContent>
		</Dialog>
	);
}
