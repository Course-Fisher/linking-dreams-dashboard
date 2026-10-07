import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { AttachmentUpload } from "#/components/shared/attachment-upload";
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
import { refundsKeys } from "#/features/shared/refunds/constants";
import {
	useAttachRefundProof,
	useReviewRefund,
} from "#/features/shared/refunds/mutations";
import type { IRefundRequest } from "#/features/shared/refunds/types";
import { refundStatusVariant } from "#/features/shared/refunds/utils";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";

function Row({ label, value }: { label: string; value: ReactNode }) {
	return (
		<div className="flex items-start justify-between gap-4 text-sm">
			<span className="shrink-0 text-muted-foreground">{label}</span>
			<span className="text-right font-medium break-words">{value}</span>
		</div>
	);
}

interface RefundReviewDialogProps {
	viewerRole: "admin" | "instructor";
	refund: IRefundRequest;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function RefundReviewDialog({
	viewerRole,
	refund,
	isOpen,
	onOpenChange,
}: RefundReviewDialogProps) {
	const queryClient = useQueryClient();
	const [adminRemarks, setAdminRemarks] = useState(refund.adminRemarks ?? "");
	const [proofImage, setProofImage] = useState(refund.proofImage ?? "");

	const mutation = useMutation({
		...useReviewRefund(() => {
			queryClient.invalidateQueries({ queryKey: refundsKeys.all });
			onOpenChange(false);
		}),
	});

	const proofMutation = useMutation({
		...useAttachRefundProof(() => {
			queryClient.invalidateQueries({ queryKey: refundsKeys.all });
			onOpenChange(false);
		}),
	});

	const canUpdate = useHasPermission("refunds", "update");
	const courseTitle =
		refund.transaction.course?.title ?? refund.transaction.courseTitle ?? "-";
	const isPending = refund.status === "pending" && canUpdate;
	const canAttachProof = refund.status === "approved" && canUpdate;
	const hasNewProof = proofImage !== "" && proofImage !== refund.proofImage;

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>{refund.student.name}</DialogTitle>
					<DialogDescription>{refund.student.email}</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col gap-4">
					<Row label="Course" value={courseTitle} />
					<Row
						label="Amount paid"
						value={formatMoney(refund.transaction.amount)}
					/>
					<Row
						label="Status"
						value={
							<Badge
								variant={refundStatusVariant(refund.status)}
								className="capitalize"
							>
								{refund.status}
							</Badge>
						}
					/>
					<Row label="Requested" value={formatDateTime(refund.createdAt)} />

					<Separator />

					<div className="flex flex-col gap-1.5">
						<span className="text-sm text-muted-foreground">
							Student's reason
						</span>
						<p className="text-sm">{refund.reason}</p>
					</div>

					<div className="flex flex-col gap-1.5">
						<span
							className="text-sm text-muted-foreground"
							id="admin-remarks-label"
						>
							{isPending ? "Remarks (optional)" : "Remarks"}
						</span>
						<Textarea
							aria-labelledby="admin-remarks-label"
							value={adminRemarks}
							onChange={(e) => setAdminRemarks(e.target.value)}
							disabled={!isPending}
							placeholder="Add a note for the student..."
						/>
					</div>

					{isPending || canAttachProof ? (
						<div className="flex flex-col gap-1.5">
							<span className="text-sm text-muted-foreground">
								{isPending ? "Refund proof (optional)" : "Refund proof"}
							</span>
							<AttachmentUpload
								value={proofImage}
								onChange={setProofImage}
								onRemove={() => setProofImage("")}
								folder="refunds/proofs"
								scope="private"
								label="Upload refund proof"
							/>
						</div>
					) : (
						refund.proofImage && (
							<a
								href={refund.proofImage}
								target="_blank"
								rel="noopener noreferrer"
								className="flex flex-col gap-1.5"
							>
								<span className="text-sm text-muted-foreground">
									Refund proof
								</span>
								<img
									src={refund.proofImage}
									alt="Refund proof"
									className="h-40 w-full rounded-lg border object-cover"
								/>
							</a>
						)
					)}
				</div>

				{canAttachProof && (
					<DialogFooter>
						<Button
							disabled={proofMutation.isPending || !hasNewProof}
							onClick={() =>
								proofMutation.mutate({
									viewerRole,
									id: refund.id,
									proofImage,
								})
							}
						>
							Save proof
						</Button>
					</DialogFooter>
				)}

				{isPending && (
					<DialogFooter>
						<Button
							variant="outline"
							disabled={mutation.isPending}
							onClick={() =>
								mutation.mutate({
									viewerRole,
									id: refund.id,
									status: "rejected",
									adminRemarks,
									proofImage: proofImage || undefined,
								})
							}
						>
							Reject
						</Button>
						<Button
							disabled={mutation.isPending}
							onClick={() =>
								mutation.mutate({
									viewerRole,
									id: refund.id,
									status: "approved",
									adminRemarks,
									proofImage: proofImage || undefined,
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
