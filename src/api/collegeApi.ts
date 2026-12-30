import { CollegeFilter, PageResponse, CollegeList, CollegeDetails } from "@/types/college";
import axiosInstance from "./axiosInstance";

/* ============================================================
 * API
 * ============================================================ */

export const collegeApi = {
  getAll: (
    examCode: string,
    params?: CollegeFilter & {
      page?: number;
      size?: number;
      sort?: string;
    },
  ) =>
    axiosInstance.get<PageResponse<CollegeList>>(
      `/api/public/colleges/exams/${examCode}`,
      { params },
    ),

  getCollegeDetails: (examCode: string, collegeCode: string) =>
    axiosInstance.get<CollegeDetails>(
      `/api/public/colleges/exams/${examCode}/colleges/${collegeCode}`,
    ),

  /* ---------------- Admin APIs ---------------- */

  getAdminColleges: (params: {
    keyword?: string;
    page?: number;
    size?: number;
    sort?: string;
  }) =>
    axiosInstance.get<PageResponse<CollegeDetails>>("/api/admin/colleges", {
      params,
    }),

  create: (data: Partial<CollegeDetails>) =>
    axiosInstance.post("/api/admin/colleges", data),

  update: (data: Partial<CollegeDetails>) =>
    axiosInstance.put("/api/admin/colleges", data),

  delete: (collegeCode: string) =>
    axiosInstance.delete(`/api/admin/colleges/${collegeCode}`),
};
