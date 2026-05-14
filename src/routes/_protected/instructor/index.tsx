import { LoadingState } from "#/components/common/loading-state";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { getInstructorDashboardOverviewOptions } from "#/features/instructor/dashboard/api";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, DollarSign, GraduationCap, Users } from "lucide-react";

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
      subtitle: "From your courses",
      icon: DollarSign,
      color: "text-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-950",
    },
  ];

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader>
              <CardTitle>{stat.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight">
                {stat.value}
              </div>
            </CardContent>
            <CardFooter>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.subtitle}
              </p>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
