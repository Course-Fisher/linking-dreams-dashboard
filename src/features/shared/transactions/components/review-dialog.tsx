import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
	BookOpenIcon,
	HashIcon,
	ImageIcon,
	PhoneIcon,
	StickyNoteIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { AttachmentUpload } from "#/components/shared/attachment-upload";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Textarea } from "#/components/ui/textarea";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { transactionsKeys } from "#/features/shared/transactions/constants";
import { useReviewTransaction } from "#/features/shared/transactions/mutations";
import type { ITransaction } from "#/features/shared/transactions/types";
import { transactionStatusVariant } from "#/features/shared/transactions/utils";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";
import { cn } from "#/lib/utils";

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

function NoteRow({ label, value }: { label: string; value: ReactNode }) {
	return (
		<div className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm">
			<dt className="shrink-0 text-muted-foreground">{label}</dt>
			<dd className="text-right font-medium break-words">{value}</dd>
		</div>
	);
}

function ProofImage({ label, src }: { label: string; src: string }) {
	return (
		<a
			href={src}
			target="_blank"
			rel="noopener noreferrer"
			className="flex flex-col gap-1.5"
		>
			<span className="text-xs text-muted-foreground">{label}</span>
			<img
				src={src}
				alt={label}
				className="h-40 w-full rounded-lg border object-cover transition-opacity hover:opacity-90"
			/>
		</a>
	);
}

interface TransactionReviewDialogProps {
	transaction: ITransaction;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function TransactionReviewDialog({
	transaction,
	isOpen,
	onOpenChange,
}: TransactionReviewDialogProps) {
	const queryClient = useQueryClient();
	const [adminRemarks, setAdminRemarks] = useState("");
	const [invoiceImage, setInvoiceImage] = useState(
		transaction.invoiceImage ?? "",
	);
	const canUpdate = useHasPermission("transactions", "update");

	const mutation = useMutation({
		...useReviewTransaction(() => {
			queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
			onOpenChange(false);
		}),
	});

	const isManual = !!transaction.paymentProofUrl;
	const isReapproval =
		transaction.status === "failed" && !!transaction.reviewedAt;
	const canReview =
		canUpdate && isManual && (transaction.status === "pending" || isReapproval);

	const proofImages = [
		isManual &&
			transaction.paymentProofUrl && {
				label: "Payment proof",
				src: transaction.paymentProofUrl,
			},
		transaction.billImage && {
			label: "Bill image",
			src: transaction.billImage,
		},
		transaction.systemImage &&
			canUpdate && { label: "System proof", src: transaction.systemImage },
		!canReview &&
			transaction.invoiceImage && {
				label: "Invoice",
				src: transaction.invoiceImage,
			},
	].filter((image): image is { label: string; src: string } => !!image);

	const hasNotes = !!transaction.remarks || !!transaction.adminRemarks;

	return (
		<ViewDialog
			title={transaction.student.name}
			description={transaction.student.email}
			open={isOpen}
			onOpenChange={onOpenChange}
			hideHeader
			footer={
				canReview && (
					<>
						{!isReapproval && (
							<Button
								variant="outline"
								disabled={mutation.isPending || !adminRemarks.trim()}
								onClick={() =>
									mutation.mutate({
										id: transaction.id,
										action: "reject",
										reason: adminRemarks,
										invoiceImage: invoiceImage || undefined,
									})
								}
							>
								Reject
							</Button>
						)}
						<Button
							disabled={mutation.isPending}
							onClick={() =>
								mutation.mutate({
									id: transaction.id,
									action: "approve",
									reason: adminRemarks || undefined,
									invoiceImage: invoiceImage || undefined,
								})
							}
						>
							{isReapproval ? "Approve anyway" : "Approve"}
						</Button>
					</>
				)
			}
		>
			<div className="flex flex-col gap-6 py-2">
				<header className="flex items-start gap-4">
					<Avatar className="size-12">
						<AvatarFallback className="bg-primary/10 font-bold uppercase text-primary">
							{transaction.student.name.charAt(0)}
						</AvatarFallback>
					</Avatar>
					<div className="min-w-0 flex-1">
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0">
								<h2 className="truncate text-lg font-semibold leading-tight">
									{transaction.student.name}
								</h2>
								<p className="truncate text-sm text-muted-foreground">
									{transaction.student.email}
								</p>
							</div>
							<Badge
								variant={transactionStatusVariant(transaction.status)}
								className="shrink-0 capitalize"
							>
								{transaction.status}
							</Badge>
						</div>
						<div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
							<span className="flex items-center gap-1.5 font-medium">
								<BookOpenIcon className="size-3.5 text-muted-foreground" />
								{transaction.course.title}
							</span>
							<span className="flex items-center gap-1 text-muted-foreground">
								<HashIcon className="size-3.5" />
								Transaction {transaction.id}
							</span>
						</div>
					</div>
				</header>

				<dl className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-lg border bg-muted/30 p-4 min-[420px]:grid-cols-2 sm:grid-cols-3">
					<Fact
						label="Amount"
						value={formatMoney(transaction.amount)}
						emphasis
					/>
					<Fact
						label="Coupon"
						value={
							transaction.couponCode ?? (
								<span className="text-muted-foreground">-</span>
							)
						}
					/>
					<Fact
						label="Discount"
						value={
							Number(transaction.discountPercent ?? 0) > 0 ? (
								`${Number(transaction.discountPercent)}% (${formatMoney(transaction.discountAmount)})`
							) : (
								<span className="text-muted-foreground">-</span>
							)
						}
					/>
					<Fact
						label="Type"
						value={
							transaction.purchaseType ? (
								<Badge variant="outline" className="capitalize">
									{transaction.purchaseType}
								</Badge>
							) : (
								<span className="text-muted-foreground">-</span>
							)
						}
					/>
					<Fact
						label="Requested"
						value={formatDateTime(transaction.createdAt)}
					/>
					<Fact
						label="Reviewed"
						value={formatDateTime(transaction.reviewedAt, "Not yet")}
					/>
				</dl>

				{(proofImages.length > 0 || transaction.contactPhone) && (
					<section className="flex flex-col gap-3">
						<h3 className="flex items-center gap-2 font-heading text-sm font-bold tracking-tight">
							<ImageIcon className="size-3.5" />
							Proof
						</h3>
						{proofImages.length > 0 && (
							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								{proofImages.map((image) => (
									<ProofImage key={image.label} {...image} />
								))}
							</div>
						)}
						{transaction.contactPhone && (
							<a
								href={`tel:${transaction.contactPhone}`}
								className="flex items-center gap-1.5 text-sm hover:underline"
							>
								<PhoneIcon className="size-3.5" />
								{transaction.contactPhone}
							</a>
						)}
					</section>
				)}

				{hasNotes && (
					<section className="flex flex-col gap-3">
						<h3 className="flex items-center gap-2 font-heading text-sm font-bold tracking-tight">
							<StickyNoteIcon className="size-3.5" />
							Remarks
						</h3>
						<dl className="divide-y overflow-hidden rounded-lg border">
							{transaction.remarks && (
								<NoteRow label="Student" value={transaction.remarks} />
							)}
							{transaction.adminRemarks && (
								<NoteRow label="Admin" value={transaction.adminRemarks} />
							)}
						</dl>
					</section>
				)}

				{canReview && (
					<div className="flex flex-col gap-4">
						<div className="flex flex-col gap-1.5">
							<span
								className="text-sm text-muted-foreground"
								id="invoice-label"
							>
								Invoice (optional)
							</span>
							<AttachmentUpload
								value={invoiceImage}
								onChange={setInvoiceImage}
								onRemove={() => setInvoiceImage("")}
								folder="transactions/invoices"
								scope="private"
								label="Upload invoice"
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<span
								className="text-sm text-muted-foreground"
								id="remarks-label"
							>
								Remarks (required to reject)
							</span>
							<Textarea
								aria-labelledby="remarks-label"
								value={adminRemarks}
								onChange={(e) => setAdminRemarks(e.target.value)}
								placeholder="Add a note for the student..."
							/>
						</div>
					</div>
				)}
			</div>
		</ViewDialog>
	);
}
