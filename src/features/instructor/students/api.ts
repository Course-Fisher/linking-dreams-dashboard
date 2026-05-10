import type { IStudent } from "#/features/admin/students/types";
import { axiosInstance } from "@/lib/api-client";
import { queryOptions } from "@tanstack/react-query";

export const instructorStudentsKeys = {
  all: ["instructor", "students"] as const,
  lists: () => [...instructorStudentsKeys.all, "list"] as const,
};

export const getInstructorStudentsOptions = () => {
  return queryOptions({
    queryKey: instructorStudentsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IStudent[]>("/instructors/students");
      return data;
    },
  });
};
