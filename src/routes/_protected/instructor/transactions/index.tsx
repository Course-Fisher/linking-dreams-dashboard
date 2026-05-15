import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";

import { FeatureHeader } from "#/components/common/header/feature-header";
import { DataTable } from "#/components/common/table/data-table";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";

import { getInstructorTransactionsOptions } from "#/features/common/api/transactions";
import { VerifyTransactionDialog } from "#/features/common/components/verify-transaction-dialog";
import type { ITransaction } from "#/features/common/types";
import { transactionStatusBadge } from "#/features/common/utils/transaction";

export const Route = createFileRoute("/_protected/instructor/transactions/")({
  component: InstructorTransactionsPage,
});

function InstructorTransactionsPage() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedTx, setSelectedTx] = useState<ITransaction | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading } = useQuery(
    getInstructorTransactionsOptions({ status: statusFilter || undefined }),
  );

  const columns: ColumnDef<ITransaction>[] = [
    {
      accessorKey: "studentName",
      header: "Student",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.studentName}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.studentEmail}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "courseTitle",
      header: "Course",
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => `$${Number(row.original.amount).toLocaleString()}`,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const badge = transactionStatusBadge[row.original.status];
        return <Badge className={badge.className}>{badge.label}</Badge>;
      },
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const tx = row.original;
        const canVerify = tx.status === "pending";
        return (
          <Button
            size="sm"
            variant={canVerify ? "default" : "outline"}
            disabled={!canVerify}
            onClick={() => {
              setSelectedTx(tx);
              setDialogOpen(true);
            }}
          >
            {canVerify ? "Verify" : "View"}
          </Button>
        );
      },
    },
  ];

  const transactions = data?.data ?? [];

  return (
    <div className="p-6">
      <FeatureHeader
        title="Transactions"
        description="Review enrollment transactions for your courses"
      >
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
          </SelectContent>
        </Select>
      </FeatureHeader>

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={transactions}
          searchKey="studentName"
          searchPlaceholder="Search by student name..."
        />
      )}

      {selectedTx && (
        <VerifyTransactionDialog
          key={selectedTx.id}
          transaction={selectedTx}
          isOpen={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setSelectedTx(null);
          }}
          currentRole="instructor"
        />
      )}
    </div>
  );
}
