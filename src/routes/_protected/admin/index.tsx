import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { getAdminDashboardOverviewOptions } from "#/features/admin/dashboard/api";
import { cn } from "#/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  BookOpen,
  Clock,
  DollarSign,
  GraduationCap,
  Users,
} from "lucide-react";

export const Route = createFileRoute("/_protected/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data: overview, isLoading } = useQuery(
    getAdminDashboardOverviewOptions(),
  );

  const stats = [
    {
      title: "Total Courses",
      value: overview?.totalCourses ?? 0,
      subtitle: `${overview?.publishedCourses ?? 0} published, ${overview?.draftCourses ?? 0} draft`,
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "Total Students",
      value: overview?.totalStudents ?? 0,
      subtitle: "Active learners",
      icon: Users,
      color: "text-violet-600",
      bgColor: "bg-violet-50 dark:bg-violet-950",
    },
    {
      title: "Total Enrollments",
      value: overview?.totalEnrollments ?? 0,
      subtitle: `${overview?.activeEnrollments ?? 0} active, ${overview?.completedEnrollments ?? 0} completed`,
      icon: GraduationCap,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50 dark:bg-emerald-950",
    },
    {
      title: "Total Revenue",
      value: `$${Number(overview?.totalRevenue ?? 0).toLocaleString()}`,
      subtitle: "All time",
      icon: DollarSign,
      color: "text-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-950",
    },
    {
      title: "Pending Transactions",
      value: overview?.pendingTransactions ?? 0,
      subtitle: "Awaiting verification",
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-950",
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Dashboard Overview
        </h1>
        <p className="text-muted-foreground">
          Platform statistics and performance metrics
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <Card
            key={stat.title}
            className="relative overflow-hidden transition-all hover:shadow-md"
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={cn("p-2 rounded-lg", stat.bgColor)}>
                <stat.icon className={cn("size-5", stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight">
                {stat.value}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.subtitle}
              </p>
            </CardContent>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-primary/0 via-primary/20 to-primary/0" />
          </Card>
        ))}
      </div>
    </div>
  );
}
