import { useQuery } from "@tanstack/react-query";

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

const TABS_CONFIG = [
  { value: "basics", label: "Basics", component: BasicInfoTab },
  { value: "media", label: "Media", component: MediaTab },
  { value: "pricing", label: "Pricing", component: PricingTab },
  { value: "settings", label: "Settings", component: SettingsTab },
] as const;

export function CourseEditPage({ courseId, isAdmin }: CourseEditPageProps) {
  const { data: course, isLoading } = useQuery(getCourseOptions(courseId));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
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

  return (
    <div className="space-y-6">
      <Tabs defaultValue="basics">
        <TabsList>
          {TABS_CONFIG.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS_CONFIG.map(({ value, component: Tab }) => (
          <TabsContent key={value} value={value}>
            <Tab course={course} isAdmin={isAdmin} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
