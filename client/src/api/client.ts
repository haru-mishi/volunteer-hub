import { useAuthStore } from "../stores/authStore";

const BASE_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export type FieldErrors = Record<string, string[] | undefined>;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly fieldErrors: FieldErrors = {},
  ) {
    super(message);
  }
}

interface ErrorBody {
  message?: string;
  errors?: FieldErrors;
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = useAuthStore.getState().token;
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(0, "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบว่า API กำลังทำงาน");
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as ErrorBody;
    // Expired/invalid session → drop the token so the UI falls back to logged-out.
    if (res.status === 401 && token) useAuthStore.getState().clearToken();
    throw new ApiError(res.status, body.message ?? `Request failed (${res.status})`, body.errors);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}
