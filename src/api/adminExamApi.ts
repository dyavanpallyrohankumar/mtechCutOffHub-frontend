import axiosInstance from "./axiosInstance";
import { PageResponse } from "@/types/college";

export interface AdminExam {
  id?: number;
  examCode: string;
  examName: string;
  conductingAuthority: string;
  stateCode: string;
  stateName?: string;
}

export interface AdminState {
  id?: number;
  stateCode: string;
  stateName: string;
}

type PageParams = { page?: number; size?: number; sort?: string };

export const adminExamApi = {
  getExams: (params: PageParams & { stateCode?: string }) =>
    axiosInstance.get<PageResponse<AdminExam>>("/api/admin/exams", { params }),

  createExam: (data: AdminExam) =>
    axiosInstance.post<AdminExam>("/api/admin/exams", data),

  updateExam: (examCode: string, data: AdminExam) =>
    axiosInstance.put<AdminExam>(`/api/admin/exams/${examCode}`, data),

  deleteExam: (examCode: string) =>
    axiosInstance.delete(`/api/admin/exams/${examCode}`),

  getStates: (params: PageParams) =>
    axiosInstance.get<PageResponse<AdminState>>("/api/admin/exams/states", {
      params,
    }),

  createState: (data: AdminState) =>
    axiosInstance.post<AdminState>("/api/admin/exams/states", data),

  updateState: (stateCode: string, data: AdminState) =>
    axiosInstance.put<AdminState>(`/api/admin/exams/states/${stateCode}`, data),

  deleteState: (stateCode: string) =>
    axiosInstance.delete(`/api/admin/exams/states/${stateCode}`),
};
