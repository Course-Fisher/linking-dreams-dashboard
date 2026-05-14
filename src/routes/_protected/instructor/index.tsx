import { LoadingState } from "#/components/common/loading-state";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "#/components/ui/card";
import { Button } from "#/components/ui/button";
import { getInstructorDashboardOverviewOptions } from "#/features/instructor/dashboard/api";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  DollarSign,
  GraduationCap,
  Users,
  Clock,
  ArrowRight,
} from "lucide-react";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/_protected/instructor/")({
  component: InstructorDashboard,
});

function InstructorDashboard() {
  const { data: overview, isLoading } = useQuery(
    getInstructorDashboardOverviewOptions(),
  );

  const stats = [
    {
      title: "My Courses",
      value: overview?.totalCourses ?? 0,
      subtitle: `${overview?.publishedCourses ?? 0} published, ${overview?.draftCourses ?? 0} draft`,
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "My Students",
      value: overview?.totalStudents ?? 0,
      subtitle: "Enrolled in your courses",
      icon: Users,
      color: "text-violet-600",
      bgColor: "bg-violet-50 dark:bg-violet-950",
    },
    {
      title: "Enrollments",
      value: overview?.totalEnrollments ?? 0,
      subtitle: `${overview?.activeEnrollments ?? 0} active, ${overview?.completedEnrollments ?? 0} completed`,
      icon: GraduationCap,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50 dark:bg-emerald-950",
    },
    {
      title: "My Revenue",
      value: `${Number(overview?.totalRevenue ?? 0).toLocaleString()}`,
      subtitle: `$${Number(overview?.totalRevenue ?? 0).toLocaleString()}`,
      icon: DollarSign,
      color: "text-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-950",
    },
    {
      title: "Pending Transactions",
      value: overview?.pendingTransactions ?? 0,
      subtitle: "Awaiting your review",
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-950",
    },
  ];

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="flex flex-col gap-6 p-6">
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
            </CardContent>
            <CardFooter className="pt-0">
              <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Link
              to="/instructor/transactions"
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
            <Link
              to="/instructor/courses"
              className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              <BookOpen className="size-5 text-blue-600" />
              <div className="flex flex-col">
                <span className="font-medium">Manage Courses</span>
                <span className="text-xs text-muted-foreground">Create and edit your courses</span>
              </div>
            </Link>
            <Link
              to="/instructor/students"
              className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              <Users className="size-5 text-violet-600" />
              <div className="flex flex-col">
                <span className="font-medium">View Students</span>
                <span className="text-xs text-muted-foreground">Browse enrolled students</span>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
