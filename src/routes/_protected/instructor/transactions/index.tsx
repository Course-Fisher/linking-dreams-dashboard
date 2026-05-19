import { useInfiniteQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "#/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { ItemGroup } from "#/components/ui/item";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { TransactionItem } from "#/features/admin/transactions/components/item";
import { getInstructorTransactionsOptions } from "#/features/common/api/transactions";
import { VerifyTransactionDialog } from "#/features/common/components/verify-transaction-dialog";
import type { ITransaction } from "#/features/common/types";

export const Route = createFileRoute("/_protected/instructor/transactions/")({
  component: InstructorTransactionsPage,
});

function InstructorTransactionsPage() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedTx, setSelectedTx] = useState<ITransaction | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery(
      getInstructorTransactionsOptions({
        status: statusFilter !== "all" ? statusFilter : undefined,
      }),
    );

  const transactions = data?.pages.flatMap((page) => page.data) ?? [];

  const handleVerify = (tx: ITransaction) => {
    setSelectedTx(tx);
    setDialogOpen(true);
  };

  return (
    <>
      <div className="py-4">
        <Card>
          <CardHeader>
            <CardTitle>Transactions</CardTitle>
            <CardDescription>
              Review enrollment transactions for your courses
            </CardDescription>
            <CardAction>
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
            </CardAction>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex min-h-[200px] items-center justify-center">
                <Spinner className="size-8" />
              </div>
            ) : transactions.length === 0 ? (
              <div className="rounded-lg border border-dashed py-12 text-center text-muted-foreground">
                No transactions found.
              </div>
            ) : (
              <ItemGroup>
                {transactions.map((tx) => (
                  <TransactionItem
                    key={tx.id}
                    item={tx}
                    onVerify={handleVerify}
                  />
                ))}
              </ItemGroup>
            )}
          </CardContent>

          {hasNextPage && (
            <CardFooter>
              <div className="flex w-full justify-center">
                <Button
                  variant="outline"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? <Spinner className="mr-2" /> : null}
                  Load More
                </Button>
              </div>
            </CardFooter>
          )}
        </Card>
      </div>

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
    </>
  );
}
