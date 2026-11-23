import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	BookOpenIcon,
	CalendarCheckIcon,
	HashIcon,
	ReceiptIcon,
	UserIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAppForm } from "#/components/form";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Spinner } from "#/components/ui/spinner";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";
import { enrollmentsKeys } from "../constants";
import { useUpdateEnrollment } from "../mutations";
import { academicLabel, occupationLabel } from "../profile-labels";
import { getEnrollmentTimelineOptions } from "../queries";
import type { IEnrollment } from "../types";
import { enrollmentStatusVariant, transactionStatusVariant } from "../utils";
import { AttendanceHeatmap } from "./attendance-heatmap";
import { ModuleProgressChart } from "./module-progress-chart";

const STATUS_FORM_ID = "enrollment-status-form";
const STATUS_OPTIONS = [
	{ label: "Active", value: "active" },
	{ label: "Cancelled", value: "cancelled" },
	{ label: "Refunded", value: "refunded" },
];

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
		<div className="flex min-w-0 flex-col gap-1">
			<dt className="text-xs text-muted-foreground">{label}</dt>
			<dd
				className={cn(
					"min-w-0 break-words font-semibold tabular-nums",
					emphasis ? "text-base" : "text-sm",
				)}
			>
				{value}
			</dd>
		</div>
	);
}

function profileValue(value?: string | null) {
	return value?.trim() ? (
		value
	) : (
		<span className="font-normal text-muted-foreground">Not provided</span>
	);
}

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

	const { data: timeline, isLoading: isTimelineLoading } = useQuery({
		...getEnrollmentTimelineOptions(enrollment.id),
		enabled: enrollment.accessType !== "free",
	});

	const queryClient = useQueryClient();
	const canUpdateStatus = useHasPermission("enrollments", "update");

	const mutation = useMutation({
		...useUpdateEnrollment(() => {
			queryClient.invalidateQueries({ queryKey: enrollmentsKeys.all });
			onOpenChange(false);
		}),
	});

	const statusOptions =
		enrollment.accessType === "full"
			? [...STATUS_OPTIONS, { label: "Completed", value: "completed" }]
			: STATUS_OPTIONS;

	const statusForm = useAppForm({
		defaultValues: { status: enrollment.status },
		onSubmit: ({ value }) => {
			mutation.mutate({
				id: enrollment.id,
				status: value.status as
					| "active"
					| "completed"
					| "cancelled"
					| "refunded",
			});
		},
	});

	return (
		<ViewDialog
			title={student.name}
			description={student.email}
			open={isOpen}
			onOpenChange={onOpenChange}
			hideHeader
			footer={
				canUpdateStatus && (
					<statusForm.AppForm>
						<statusForm.SubmitButton
							formId={STATUS_FORM_ID}
							isPending={mutation.isPending}
						>
							Update status
						</statusForm.SubmitButton>
					</statusForm.AppForm>
				)
			}
		>
			<div className="flex flex-col gap-6 py-2">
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

				<dl className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-lg border bg-muted/30 p-4 min-[420px]:grid-cols-2 sm:grid-cols-3">
					<Fact
						label="Type"
						value={
							<Badge variant="outline" className="capitalize">
								{enrollment.isFreeTrial ? "Free trial" : enrollment.accessType}
							</Badge>
						}
					/>
					<Fact
						label="Total paid"
						value={formatMoney(enrollment.totalPaid)}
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
					<Fact
						label="Attendance"
						value={
							enrollment.attendance.total === 0
								? "-"
								: `${enrollment.attendance.present}/${enrollment.attendance.total}`
						}
					/>
				</dl>

				<section className="flex flex-col gap-3">
					<h3 className="flex items-center gap-2 font-heading text-sm font-bold tracking-tight">
						<UserIcon className="size-3.5" />
						Student profile
					</h3>
					<dl className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-lg border p-4 min-[420px]:grid-cols-2 sm:grid-cols-3">
						<Fact
							label="Phone"
							value={profileValue(enrollment.student.phoneNumber)}
						/>
						<Fact
							label="WhatsApp"
							value={profileValue(enrollment.student.whatsappNumber)}
						/>
						<Fact
							label="Date of birth"
							value={profileValue(enrollment.student.dateOfBirth)}
						/>
						<Fact
							label="Academic background"
							value={profileValue(academicLabel(enrollment.student.academic))}
						/>
						<Fact
							label="Occupation"
							value={profileValue(
								occupationLabel(enrollment.student.occupation),
							)}
						/>
						<Fact
							label="Current address"
							value={profileValue(
								enrollment.student.currentAddress ?? enrollment.student.address,
							)}
						/>
						<Fact
							label="Home address"
							value={profileValue(enrollment.student.homeAddress)}
						/>
					</dl>
				</section>

				{enrollment.accessType !== "free" && (
					<section className="flex flex-col gap-3">
						<h3 className="flex items-center gap-2 font-heading text-sm font-bold tracking-tight">
							<CalendarCheckIcon className="size-3.5" />
							Attendance & progress
						</h3>
						{isTimelineLoading ? (
							<div className="flex min-h-24 items-center justify-center">
								<Spinner className="size-6" />
							</div>
						) : (
							<div className="flex flex-col gap-4">
								<AttendanceHeatmap modules={timeline?.modules ?? []} />
								<ModuleProgressChart modules={timeline?.modules ?? []} />
							</div>
						)}
					</section>
				)}

				<section className="flex flex-col gap-3">
					<h3 className="flex items-center gap-2 font-heading text-sm font-bold tracking-tight">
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

				{canUpdateStatus && (
					<form
						id={STATUS_FORM_ID}
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							statusForm.handleSubmit();
						}}
					>
						<statusForm.AppField name="status">
							{(field) => (
								<field.SelectField label="Status" options={statusOptions} />
							)}
						</statusForm.AppField>
					</form>
				)}
			</div>
		</ViewDialog>
	);
}
