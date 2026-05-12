import { queryOptions } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IEnrollment } from "@/components/common/types";

export const adminEnrollmentsKeys = {
  all: ["admin", "enrollments"] as const,
  lists: () => [...adminEnrollmentsKeys.all, "list"] as const,
};

export const getAdminEnrollmentsOptions = () => {
  return queryOptions({
    queryKey: adminEnrollmentsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IEnrollment[]>("/admin/enrollments");
      return data;
    },
  });
};

