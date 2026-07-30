import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PhoneIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Separator } from "#/components/ui/separator";
import { Textarea } from "#/components/ui/textarea";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { transactionsKeys } from "#/features/shared/transactions/constants";
import { useReviewTransaction } from "#/features/shared/transactions/mutations";
import type { ITransaction } from "#/features/shared/transactions/types";
import { transactionStatusVariant } from "#/features/shared/transactions/utils";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
	return (
		<div className="flex items-start justify-between gap-4 text-sm">
			<span className="shrink-0 text-muted-foreground">{label}</span>
			<span className="text-right font-medium break-words">{value}</span>
		</div>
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
	const canUpdate = useHasPermission("transactions", "update");

	const mutation = useMutation({
		...useReviewTransaction(() => {
			queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
			onOpenChange(false);
		}),
	});

	const isManual = !!transaction.paymentProofUrl;
	const canReview = canUpdate && isManual && transaction.status === "pending";

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>{transaction.student.name}</DialogTitle>
					<DialogDescription>{transaction.student.email}</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col gap-4">
					<Row label="Course" value={transaction.course.title} />
					<Row label="Amount" value={formatMoney(transaction.amount)} />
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
					<Row
						label="Requested"
						value={formatDateTime(transaction.createdAt)}
					/>

					{isManual && (
						<>
							<Separator />
							<div className="flex flex-col gap-1.5">
								<span className="text-sm text-muted-foreground">
									Payment proof
								</span>
								{transaction.paymentProofUrl && (
									<a
										href={transaction.paymentProofUrl}
										target="_blank"
										rel="noopener noreferrer"
									>
										<img
											src={transaction.paymentProofUrl}
											alt="Payment proof"
											className="max-h-64 w-full rounded-lg border object-contain"
										/>
									</a>
								)}
							</div>
							{transaction.contactPhone && (
								<a
									href={`tel:${transaction.contactPhone}`}
									className="flex items-center gap-1.5 text-sm hover:underline"
								>
									<PhoneIcon className="size-3.5" />
									{transaction.contactPhone}
								</a>
							)}
						</>
					)}

					{(transaction.billImage || transaction.systemImage) && <Separator />}

					{transaction.billImage && (
						<div className="flex flex-col gap-1.5">
							<span className="text-sm text-muted-foreground">Bill image</span>
							<a
								href={transaction.billImage}
								target="_blank"
								rel="noopener noreferrer"
							>
								<img
									src={transaction.billImage}
									alt="Bill"
									className="max-h-64 w-full rounded-lg border object-contain"
								/>
							</a>
						</div>
					)}

					{transaction.systemImage && canUpdate && (
						<div className="flex flex-col gap-1.5">
							<span className="text-sm text-muted-foreground">
								System proof
							</span>
							<a
								href={transaction.systemImage}
								target="_blank"
								rel="noopener noreferrer"
							>
								<img
									src={transaction.systemImage}
									alt="System proof"
									className="max-h-64 w-full rounded-lg border object-contain"
								/>
							</a>
						</div>
					)}

					{transaction.status !== "pending" && transaction.adminRemarks && (
						<div className="flex flex-col gap-1.5">
							<span className="text-sm text-muted-foreground">
								Admin remarks
							</span>
							<p className="text-sm">{transaction.adminRemarks}</p>
						</div>
					)}

					{canReview && (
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
					)}
				</div>

				{canReview && (
					<DialogFooter>
						<Button
							variant="outline"
							disabled={mutation.isPending || !adminRemarks.trim()}
							onClick={() =>
								mutation.mutate({
									id: transaction.id,
									action: "reject",
									reason: adminRemarks,
								})
							}
						>
							Reject
						</Button>
						<Button
							disabled={mutation.isPending}
							onClick={() =>
								mutation.mutate({
									id: transaction.id,
									action: "approve",
									reason: adminRemarks || undefined,
								})
							}
						>
							Approve
						</Button>
					</DialogFooter>
				)}
			</DialogContent>
		</Dialog>
	);
}
