import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { CourseAnnouncementsTab } from "./components/tabs/announcements";
import { CourseEnrollmentsTab } from "./components/tabs/enrollments";
import { CourseReviewsTab } from "./components/tabs/reviews";
import { CourseSectionTab } from "./components/tabs/sections";
import { CourseWishlistsTab } from "./components/tabs/wishlists";

const CourseDetailsView = ({
  courseId,
  isAdmin = false,
}: {
  courseId: string;
  isAdmin?: boolean;
}) => {
  const TABS_CONFIG = [
    {
      value: "sections",
      label: "Sections",
      component: CourseSectionTab,
    },
    {
      value: "announcements",
      label: "Announcements",
      component: CourseAnnouncementsTab,
    },
    {
      value: "enrollments",
      label: "Enrollments",
      component: CourseEnrollmentsTab,
    },
    {
      value: "reviews",
      label: "Reviews",
      component: CourseReviewsTab,
    },
    {
      value: "wishlists",
      label: "Wishlists",
      component: CourseWishlistsTab,
    },
  ];

  return (
    <Tabs defaultValue="sections" className="w-full">
      <TabsList
        variant="line"
        className="flex w-full md:w-fit justify-start overflow-x-auto no-scrollbar border-b"
      >
        {TABS_CONFIG.map(({ value, label }) => (
          <TabsTrigger
            key={value}
            value={value}
            className="shrink-0 w-auto whitespace-nowrap"
          >
            {label}
          </TabsTrigger>
        ))}
      </TabsList>

      {TABS_CONFIG.map(({ value, component: ContentComponent }) => (
        <TabsContent key={value} value={value}>
          <ContentComponent courseId={courseId} isAdmin={isAdmin} />
        </TabsContent>
      ))}
    </Tabs>
  );
};

export default CourseDetailsView;
