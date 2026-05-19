"use client";

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "#/components/ui/item";
import type { ITransaction } from "#/features/common/types";
import { formatDate } from "date-fns";

interface TransactionItemProps {
  item: ITransaction;
  onVerify: (tx: ITransaction) => void;
}

export function TransactionItem({ item, onVerify }: TransactionItemProps) {
  return (
    <Item
      variant={item.status === "completed" ? "primary" : "muted"}
      onClick={() => onVerify(item)}
      className="cursor-pointer"
    >
      <ItemContent>
        <ItemTitle className="line-clamp-1">{item.student.name}</ItemTitle>
        <ItemDescription>
          {formatDate(item.createdAt, "yyyy-MM-dd (hh:mm a)")}
        </ItemDescription>
      </ItemContent>
      <ItemContent className="flex-none text-center">
        <ItemDescription>{item.amount}</ItemDescription>
      </ItemContent>
    </Item>
  );
}
