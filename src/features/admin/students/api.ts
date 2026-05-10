import { queryOptions } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IStudent } from "@/components/common/types";

export const adminStudentsKeys = {
  all: ["admin", "students"] as const,
  lists: () => [...adminStudentsKeys.all, "list"] as const,
};

export const getAdminStudentsOptions = () => {
  return queryOptions({
    queryKey: adminStudentsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IStudent[]>("/admins/students");
      return data;
    },
  });
};


