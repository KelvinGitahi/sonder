import { api } from "@/lib/api-client";
import type {
  AssessmentProgress,
  BlockAPayload,
  BlockBPayload,
  BlockCPayload,
  BlockDPayload,
  BlockEPayload,
} from "./types";

export const assessmentApi = {
  getProgress: () => api.get<AssessmentProgress>("/assessment/progress"),
  
  updateBlockA: (data: BlockAPayload) =>
    api.patch<AssessmentProgress>("/assessment/block/a", data),
    
  updateBlockB: (data: BlockBPayload) =>
    api.patch<AssessmentProgress>("/assessment/block/b", data),
    
  updateBlockC: (data: BlockCPayload) =>
    api.patch<AssessmentProgress>("/assessment/block/c", data),
    
  updateBlockD: (data: BlockDPayload) =>
    api.patch<AssessmentProgress>("/assessment/block/d", data),
    
  updateBlockE: (data: BlockEPayload) =>
    api.patch<AssessmentProgress>("/assessment/block/e", data),
    
  submit: () => api.post<{ message: string }>("/assessment/submit"),
};
