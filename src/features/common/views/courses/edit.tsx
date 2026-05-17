import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";

import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { Spinner } from "#/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { getCourseOptions } from "#/features/common/api/courses";
import {
  BasicInfoTab,
  MediaTab,
  PricingTab,
  SettingsTab,
} from "#/features/common/components/form/course/tab-forms";

interface CourseEditPageProps {
  courseId: string;
  isAdmin?: boolean;
}

export function CourseEditPage({ courseId, isAdmin }: CourseEditPageProps) {
  const navigate = useNavigate();
  const { data: course, isLoading } = useQuery(getCourseOptions(courseId));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Course not found
      </div>
    );
  }

  const role = isAdmin ? "admin" : "instructor";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() =>
            navigate({ to: `/${role}/courses/$courseId`, params: { courseId } })
          }
        >
          <ArrowLeftIcon className="size-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{course.title}</h1>
          <Link
            to={`/${role}/courses/$courseId`}
            params={{ courseId }}
            className="text-sm text-primary hover:underline"
          >
            Back to course details
          </Link>
        </div>
      </div>

      <Tabs defaultValue="basic-info">
        <TabsList>
          <TabsTrigger value="basic-info">Basic Info</TabsTrigger>
          <TabsTrigger value="media">Media</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="basic-info" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent>
              <BasicInfoTab course={course} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="media" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Media</CardTitle>
            </CardHeader>
            <CardContent>
              <MediaTab course={course} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent>
              <PricingTab course={course} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <SettingsTab course={course} isAdmin={isAdmin} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
