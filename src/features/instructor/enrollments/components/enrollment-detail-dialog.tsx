import {
	CalendarIcon,
	CircleCheckBigIcon,
	HashIcon,
	MailIcon,
	ReceiptIcon,
	WalletIcon,
} from "lucide-react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Separator } from "#/components/ui/separator";
import { cn } from "#/lib/utils";
import type { IEnrollment } from "../types";
import {
	enrollmentStatusVariant,
	formatDateTime,
	formatMoney,
	transactionStatusVariant,
} from "../utils";

function Stat({
	label,
	value,
	icon: Icon,
	color,
	bg,
}: {
	label: string;
	value: React.ReactNode;
	icon: typeof WalletIcon;
	color: string;
	bg: string;
}) {
	return (
		<Card>
			<CardContent className="flex items-center gap-3 py-4">
				<div className={cn("rounded-lg p-2", bg)}>
					<Icon className={cn("size-4", color)} />
				</div>
				<div className="flex flex-col">
					<span className="text-xs text-muted-foreground">{label}</span>
					<span className="text-sm font-semibold">{value}</span>
				</div>
			</CardContent>
		</Card>
	);
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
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
	const { transaction } = enrollment;

	return (
		<ViewDialog
			title={enrollment.student.name}
			description={enrollment.student.email}
			open={isOpen}
			onOpenChange={onOpenChange}
			hideHeader
		>
			<div className="flex flex-col gap-4 py-4">
				<Card>
					<CardHeader className="flex flex-row items-center gap-4">
						<Avatar className="size-14">
							<AvatarFallback className="text-lg font-semibold uppercase">
								{enrollment.student.name.charAt(0)}
							</AvatarFallback>
						</Avatar>
						<div className="flex flex-1 flex-col gap-1">
							<CardTitle className="text-xl">
								{enrollment.student.name}
							</CardTitle>
							<CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
								<span className="flex items-center gap-1">
									<MailIcon className="size-3" />
									{enrollment.student.email}
								</span>
								{enrollment.crn !== undefined && (
									<>
										<span className="text-foreground/40">|</span>
										<span className="flex items-center gap-1">
											<HashIcon className="size-3" />
											CRN {enrollment.crn}
										</span>
									</>
								)}
							</CardDescription>
							{enrollment.course?.title && (
								<p className="mt-1 text-sm font-medium">
									{enrollment.course.title}
								</p>
							)}
						</div>
						<Badge
							variant={enrollmentStatusVariant(enrollment.status)}
							className="h-fit capitalize"
						>
							{enrollment.status}
						</Badge>
					</CardHeader>
				</Card>

				<div className="grid grid-cols-2 gap-4">
					<Stat
						label="Price paid"
						value={formatMoney(enrollment.pricePaid)}
						icon={WalletIcon}
						color="text-green-600"
						bg="bg-green-50 dark:bg-green-950"
					/>
					<Stat
						label="Enrolled"
						value={formatDateTime(enrollment.enrolledAt)}
						icon={CalendarIcon}
						color="text-violet-600"
						bg="bg-violet-50 dark:bg-violet-950"
					/>
					<Stat
						label="Completed"
						value={formatDateTime(enrollment.completedAt)}
						icon={CircleCheckBigIcon}
						color="text-emerald-600"
						bg="bg-emerald-50 dark:bg-emerald-950"
					/>
					<Stat
						label="Payment status"
						value={
							transaction ? (
								<Badge
									variant={transactionStatusVariant(transaction.status)}
									className="capitalize"
								>
									{transaction.status}
								</Badge>
							) : (
								"-"
							)
						}
						icon={ReceiptIcon}
						color="text-blue-600"
						bg="bg-blue-50 dark:bg-blue-950"
					/>
				</div>

				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2 text-sm">
							<ReceiptIcon className="size-4 text-muted-foreground" />
							Transaction
						</CardTitle>
					</CardHeader>
					<CardContent className="flex flex-col gap-3">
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
									<>
										<Separator />
										<a
											href={transaction.image}
											target="_blank"
											rel="noopener noreferrer"
											className="block"
										>
											<img
												src={transaction.image}
												alt="Payment proof"
												className="max-h-48 w-full rounded-md border object-contain"
											/>
										</a>
									</>
								)}
							</>
						) : (
							<p className="text-sm text-muted-foreground">
								No transaction record for this enrollment.
							</p>
						)}
					</CardContent>
				</Card>
			</div>
		</ViewDialog>
	);
}
