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
import { SelectFilter } from "#/components/shared/select-filter";
import { Spinner } from "#/components/ui/spinner";

import { getAdminTransactionsOptions } from "#/features/shared/transactions/api";
import { VerifyTransactionDialog } from "#/features/shared/transactions/components/verify-transaction-dialog";
import type { ITransaction } from "#/features/shared/transactions/types";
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
              <SelectFilter
                value={statusFilter}
                onValueChange={setStatusFilter}
                placeholder="Filter by status"
                items={[
                  { value: "all", label: "All Status" },
                  { value: "pending", label: "Pending" },
                  { value: "completed", label: "Completed" },
                  { value: "failed", label: "Failed" },
                  { value: "refunded", label: "Refunded" },
                ]}
              />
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
