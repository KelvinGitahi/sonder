import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { assessmentApi } from "../api";

const PROGRESS_KEY = ["assessment", "progress"];

export function useAssessmentProgress() {
  return useQuery({
    queryKey: PROGRESS_KEY,
    queryFn: assessmentApi.getProgress,
  });
}

export function useSaveBlock() {
  const queryClient = useQueryClient();

  const mutationA = useMutation({
    mutationFn: assessmentApi.updateBlockA,
    onSuccess: (data) => queryClient.setQueryData(PROGRESS_KEY, data),
  });

  const mutationB = useMutation({
    mutationFn: assessmentApi.updateBlockB,
    onSuccess: (data) => queryClient.setQueryData(PROGRESS_KEY, data),
  });

  const mutationC = useMutation({
    mutationFn: assessmentApi.updateBlockC,
    onSuccess: (data) => queryClient.setQueryData(PROGRESS_KEY, data),
  });

  const mutationD = useMutation({
    mutationFn: assessmentApi.updateBlockD,
    onSuccess: (data) => queryClient.setQueryData(PROGRESS_KEY, data),
  });

  const mutationE = useMutation({
    mutationFn: assessmentApi.updateBlockE,
    onSuccess: (data) => queryClient.setQueryData(PROGRESS_KEY, data),
  });

  const submitMutation = useMutation({
    mutationFn: assessmentApi.submit,
  });

  return {
    saveBlockA: mutationA,
    saveBlockB: mutationB,
    saveBlockC: mutationC,
    saveBlockD: mutationD,
    saveBlockE: mutationE,
    submit: submitMutation,
  };
}
