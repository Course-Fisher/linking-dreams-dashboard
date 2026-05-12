import { queryOptions } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IEnrollment } from "@/components/common/types";

export const instructorEnrollmentsKeys = {
  all: ["instructor", "enrollments"] as const,
  lists: () => [...instructorEnrollmentsKeys.all, "list"] as const,
};

export const getInstructorEnrollmentsOptions = () => {
  return queryOptions({
    queryKey: instructorEnrollmentsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IEnrollment[]>("/instructors/enrollments");
      return data;
    },
  });
};

