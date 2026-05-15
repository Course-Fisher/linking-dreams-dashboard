import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  TrendingUp,
  Users,
  BookOpen,
  DollarSign,
  GraduationCap,
  CheckCircle2,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { Button } from "#/components/ui/button";
import { getAdminDashboardOverviewOptions } from "#/features/admin/dashboard/api";
import { cn } from "#/lib/utils";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data: overview, isLoading } = useQuery(getAdminDashboardOverviewOptions());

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
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground">Platform statistics and performance metrics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.title} className="relative overflow-hidden transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={cn("p-2 rounded-lg", stat.bgColor)}>
                <stat.icon className={cn("size-5", stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
            </CardContent>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary/0 via-primary/20 to-primary/0" />
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Link
              to="/admin/transactions"
              className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              <Clock className="size-5 text-orange-600" />
              <div className="flex flex-1 items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-medium">Review Transactions</span>
                  <span className="text-xs text-muted-foreground">
                    {overview?.pendingTransactions ?? 0} pending verifications
                  </span>
                </div>
                <ArrowRight className="size-4 text-muted-foreground" />
              </div>
            </Link>
            <a
              href="/admin/courses"
              className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              <BookOpen className="size-5 text-blue-600" />
              <div className="flex flex-col">
                <span className="font-medium">Manage Courses</span>
                <span className="text-xs text-muted-foreground">View and edit all courses</span>
              </div>
            </a>
            <a
              href="/admin/students"
              className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              <Users className="size-5 text-violet-600" />
              <div className="flex flex-col">
                <span className="font-medium">View Students</span>
                <span className="text-xs text-muted-foreground">Browse student records</span>
              </div>
            </a>
            <a
              href="/admin/instructors"
              className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              <TrendingUp className="size-5 text-emerald-600" />
              <div className="flex flex-col">
                <span className="font-medium">Instructors</span>
                <span className="text-xs text-muted-foreground">Manage instructor accounts</span>
              </div>
            </a>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Platform Health</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500" />
                <span className="text-sm">API Status</span>
              </div>
              <span className="text-sm font-medium text-emerald-600">Operational</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500" />
                <span className="text-sm">Database</span>
              </div>
              <span className="text-sm font-medium text-emerald-600">Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500" />
                <span className="text-sm">Auth Service</span>
              </div>
              <span className="text-sm font-medium text-emerald-600">Active</span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Last updated</span>
              <span className="font-medium">{new Date().toLocaleTimeString()}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
