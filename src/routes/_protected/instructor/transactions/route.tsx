import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/transactions")({
  staticData: {
    breadcrumb: ["Transactions"],
  },
});
