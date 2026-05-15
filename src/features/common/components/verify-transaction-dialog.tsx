"use client";

import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "#/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field";
import { Spinner } from "#/components/ui/spinner";
import { Textarea } from "#/components/ui/textarea";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as z from "zod";

import {
  transactionsKeys,
  verifyTransaction,
} from "#/features/common/api/transactions";
import type { ITransaction } from "#/features/common/types";
import { transactionStatusBadge } from "#/features/common/utils/transaction";

interface VerifyTransactionDialogProps {
  transaction: ITransaction;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentRole: "admin" | "instructor";
}

const verifySchema = z.object({
  adminRemarks: z.string().max(500, "Remarks must be under 500 characters."),
});

export function VerifyTransactionDialog({
  transaction,
  isOpen,
  onOpenChange,
  currentRole,
}: VerifyTransactionDialogProps) {
  const queryClient = useQueryClient();
  const badge = transactionStatusBadge[transaction.status];

  const verifyMutation = useMutation({
    mutationFn: verifyTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
      onOpenChange(false);
      form.reset();
    },
  });

  const form = useForm({
    defaultValues: {
      adminRemarks: "",
    },
    validators: {
      onSubmit: verifySchema,
    },
    onSubmit: async ({ value }) => {
      verifyMutation.mutate({
        id: transaction.id,
        status: "completed",
        adminRemarks: value.adminRemarks || undefined,
        role: currentRole,
      });
    },
  });

  const handleDecline = () => {
    const remarks = form.state.values.adminRemarks || undefined;
    verifyMutation.mutate({
      id: transaction.id,
      status: "failed",
      adminRemarks: remarks,
      role: currentRole,
    });
  };

  const isPending = verifyMutation.isPending;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onOpenChange(false);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Transaction Details</DialogTitle>
          <DialogDescription>
            Review and verify the enrollment transaction
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Student</span>
              <p className="font-medium">{transaction.studentName}</p>
              <p className="text-xs text-muted-foreground">
                {transaction.studentEmail}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Course</span>
              <p className="font-medium">{transaction.courseTitle}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Amount</span>
              <p className="font-medium">
                ${Number(transaction.amount).toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Status</span>
              <div className="mt-1">
                <Badge className={badge.className}>{badge.label}</Badge>
              </div>
            </div>
          </div>

          {transaction.image && (
            <div>
              <span className="text-sm text-muted-foreground">
                Payment Screenshot
              </span>
              <img
                src={transaction.image}
                alt="Payment screenshot"
                className="mt-1 rounded border max-h-48 object-contain"
              />
            </div>
          )}

          {transaction.remarks && (
            <div>
              <span className="text-sm text-muted-foreground">
                Student Remarks
              </span>
              <p className="mt-1 text-sm p-2 rounded bg-muted">
                {transaction.remarks}
              </p>
            </div>
          )}

          {transaction.adminRemarks && (
            <div>
              <span className="text-sm text-muted-foreground">
                Admin Remarks
              </span>
              <p className="mt-1 text-sm p-2 rounded bg-muted">
                {transaction.adminRemarks}
              </p>
            </div>
          )}

          {transaction.status === "pending" && (
            <form
              id="verify-transaction-form"
              onSubmit={(e) => {
                e.preventDefault();
                form.handleSubmit();
              }}
            >
              <FieldGroup>
                <form.Field name="adminRemarks">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>
                          Admin Remarks
                        </FieldLabel>
                        <FieldContent>
                          <Textarea
                            id={field.name}
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            placeholder="Optional note about this decision..."
                            rows={3}
                            aria-invalid={isInvalid}
                          />
                          <p className="text-xs text-muted-foreground">
                            {(field.state.value ?? "").length}/500 characters
                          </p>
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </FieldContent>
                      </Field>
                    );
                  }}
                </form.Field>
              </FieldGroup>
            </form>
          )}
        </div>

        {transaction.status === "pending" && (
          <form.Subscribe
            selector={(state) => [state.isSubmitting, state.canSubmit]}
            children={([isSubmitting, canSubmit]) => (
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDecline}
                  disabled={isPending || isSubmitting}
                >
                  {(isPending || isSubmitting) && <Spinner className="mr-2" />}
                  Decline
                </Button>
                <Button
                  type="submit"
                  form="verify-transaction-form"
                  disabled={isPending || isSubmitting || !canSubmit}
                >
                  {(isPending || isSubmitting) && <Spinner className="mr-2" />}
                  Approve
                </Button>
              </div>
            )}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
