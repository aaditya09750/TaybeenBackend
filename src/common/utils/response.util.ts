import { ApiResponse } from "../responses/api-response.interface";

export function formatSuccessResponse<T>(
  data: T,
  message = "Success",
  meta?: Record<string, unknown>
): ApiResponse<T> {
  return {
    success: true,
    message,
    data,
    meta,
    timestamp: new Date().toISOString(),
  };
}

export function formatMessageResponse(message: string): ApiResponse<null> {
  return {
    success: true,
    message,
    data: null,
    timestamp: new Date().toISOString(),
  };
}
