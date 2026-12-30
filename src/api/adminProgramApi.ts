import axiosInstance from "./axiosInstance";
import { PageResponse } from "@/types/college";

export interface CollegeProgramAdmin {
  id?: number;
  collegeProgramCode: string;
  collegeCode: string;
  collegeName?: string;
  examCode: string;
  examName?: string;
  courseCode: string;
  courseName?: string;
  intake?: number;
  fee?: number;
  selfFinance?: boolean;
  affiliatedUniversity?: string;
  region?: string;
  minorityStatus?: string;
  collegeType?: string;
  aidedStatus?: string;
  hostelAvailability?: string;
  phoneNumber?: string;
  email?: string;
  website?: string;
}

export interface ProgramFilter {
  collegeCode?: string;
  examCode?: string;
  courseCode?: string;
  page?: number;
  size?: number;
}

export const adminProgramApi = {
  getAll: (params: ProgramFilter) =>
    axiosInstance.get<PageResponse<CollegeProgramAdmin>>("/api/admin/branches", {
      params,
    }),

  create: (data: Partial<CollegeProgramAdmin>) =>
    axiosInstance.post<CollegeProgramAdmin>("/api/admin/branches", data),

  update: (code: string, data: Partial<CollegeProgramAdmin>) =>
    axiosInstance.put<CollegeProgramAdmin>(`/api/admin/branches/${code}`, data),

  delete: (code: string) => axiosInstance.delete(`/api/admin/branches/${code}`),
};
