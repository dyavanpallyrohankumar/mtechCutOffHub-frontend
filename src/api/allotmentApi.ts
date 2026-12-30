import axiosInstance from "./axiosInstance";
import { PageResponse } from "@/types/college";

type PageParams = { page?: number; size?: number };

export interface Allotment {
  id: number;
  studentName: string;
  category: string;
  gender: string;
  region: string;
  exam: string;
  scoreOrPercentile: string;
  rank: number;
  allotedCategory: string;
  phase: string;
  year: number;
  collegeProgramCode: string;
  branchId: number;
}

export const allotmentApi = {
  create: (data: Partial<Allotment>) =>
    axiosInstance.post("/api/admin/allotments", data),

  getAll: (params?: PageParams) =>
    axiosInstance.get<PageResponse<Allotment>>("/api/admin/allotments", {
      params,
    }),

  getByCollege: (collegeCode: string, params?: PageParams) =>
    axiosInstance.get<PageResponse<Allotment>>(
      `/api/admin/allotments/college/${collegeCode}`,
      { params },
    ),

  getByBranch: (collegeProgramCode: string, params?: PageParams) =>
    axiosInstance.get<PageResponse<Allotment>>(
      `/api/admin/allotments/branch/${collegeProgramCode}`,
      { params },
    ),

  getByCollegeAndBranch: (
    collegeCode: string,
    collegeProgramCode: string,
    params?: PageParams,
  ) =>
    axiosInstance.get<PageResponse<Allotment>>(
      `/api/admin/allotments/college/${collegeCode}/branch/${collegeProgramCode}`,
      { params },
    ),

  uploadCsv: (formData: FormData) =>
    axiosInstance.post(
      "/api/admin/allotments/upload",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    ),
};

