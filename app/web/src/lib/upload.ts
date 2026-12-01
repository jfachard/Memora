import { apiFetch } from "@/lib/api";
import type { UploadUrlResponse } from "@/lib/types";

export async function uploadImage(file: File) {
  const body = new FormData();
  body.append("file", file);
  return apiFetch<UploadUrlResponse>("/upload/image", {
    method: "POST",
    body,
  });
}

export async function uploadPdf(file: File) {
  const body = new FormData();
  body.append("file", file);
  return apiFetch<UploadUrlResponse>("/upload/pdf", {
    method: "POST",
    body,
  });
}
