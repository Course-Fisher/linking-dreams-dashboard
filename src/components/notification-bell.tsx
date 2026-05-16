import { useQuery } from "@tanstack/react-query";
import { BellIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { getUnreadNotificationsCountOptions } from "#/features/common/api/notifications";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";

export function NotificationBell({ role }: { role: "admin" | "instructor" }) {
  const { data } = useQuery(getUnreadNotificationsCountOptions());
  const unreadCount = data?.unreadCount ?? 0;

  return (
    <Button variant="ghost" size="icon" className="relative" asChild>
      <Link
        to={
          role === "admin"
            ? "/admin/notifications"
            : "/instructor/notifications"
        }
      >
        <BellIcon className="size-5" />
        {unreadCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full p-0 text-[10px]"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </Badge>
        )}
      </Link>
    </Button>
  );
}
