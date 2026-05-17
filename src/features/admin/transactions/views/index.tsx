"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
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

import { getAdminTransactionsOptions } from "#/features/common/api/transactions";
import { VerifyTransactionDialog } from "#/features/common/components/verify-transaction-dialog";
import type { ITransaction } from "#/features/common/types";
import { TransactionItem } from "../components/item";

export function AdminTransactionsView() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [selectedTx, setSelectedTx] = useState<ITransaction | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery(
      getAdminTransactionsOptions({ status: statusFilter || undefined }),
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
              Review and manage enrollment transactions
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
          currentRole="admin"
        />
      )}
    </>
  );
}
