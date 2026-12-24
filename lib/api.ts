const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000/api/v1";

const ACCESS_TOKEN_KEY =
  "ccek_access_token";

const REFRESH_TOKEN_KEY =
  "ccek_refresh_token";

let refreshPromise:
  Promise<string | null> | null = null;

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(
    message: string,
    status: number,
    data?: unknown
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function getAccessToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(
    ACCESS_TOKEN_KEY
  );
}

export function getRefreshToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(
    REFRESH_TOKEN_KEY
  );
}

export function saveAccessToken(
  token: string
) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(
    ACCESS_TOKEN_KEY,
    token
  );
}

export function saveTokens(
  access: string,
  refresh: string
) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(
    ACCESS_TOKEN_KEY,
    access
  );

  localStorage.setItem(
    REFRESH_TOKEN_KEY,
    refresh
  );
}

export function clearTokens() {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem(
    ACCESS_TOKEN_KEY
  );

  localStorage.removeItem(
    REFRESH_TOKEN_KEY
  );
}

async function refreshAccessToken(): Promise<
  string | null
> {
  const refresh = getRefreshToken();

  if (!refresh) {
    return null;
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(
          `${API_URL}/auth/token/refresh/`,
          {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              refresh,
            }),
          }
        );

        if (!response.ok) {
          clearTokens();
          return null;
        }

        const data =
          await response.json();

        if (!data.access) {
          clearTokens();
          return null;
        }

        saveAccessToken(data.access);

        if (data.refresh) {
          localStorage.setItem(
            REFRESH_TOKEN_KEY,
            data.refresh
          );
        }

        return data.access;
      } catch (error) {
        console.error(
          "Token refresh failed:",
          error
        );

        clearTokens();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

export async function api<T>(
  endpoint: string,
  options: RequestInit = {},
  auth = true,
  retry = true
): Promise<T> {
  const headers = new Headers(
    options.headers
  );

  headers.set(
    "Accept",
    "application/json"
  );

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  if (auth) {
    const token = getAccessToken();

    if (token) {
      headers.set(
        "Authorization",
        `Bearer ${token}`
      );
    }
  }

  let response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );

  /*
   * Access token expired.
   * Try refresh once.
   */
  if (
    response.status === 401 &&
    auth &&
    retry
  ) {
    const newAccessToken =
      await refreshAccessToken();

    if (newAccessToken) {
      const retryHeaders =
        new Headers(options.headers);

      retryHeaders.set(
        "Accept",
        "application/json"
      );

      if (
        options.body &&
        !(options.body instanceof FormData)
      ) {
        retryHeaders.set(
          "Content-Type",
          "application/json"
        );
      }

      retryHeaders.set(
        "Authorization",
        `Bearer ${newAccessToken}`
      );

      response = await fetch(
        `${API_URL}${endpoint}`,
        {
          ...options,
          headers: retryHeaders,
        }
      );
    } else {
      clearTokens();

      throw new ApiError(
        "Authentication required.",
        401
      );
    }
  }

  const contentType =
    response.headers.get(
      "content-type"
    ) || "";

  const data =
    contentType.includes(
      "application/json"
    )
      ? await response.json()
      : await response.text();

  if (!response.ok) {
    let message =
      "Request failed.";

    if (
      typeof data === "object" &&
      data !== null
    ) {
      if ("detail" in data) {
        message = String(
          (data as {
            detail: unknown;
          }).detail
        );
      } else if ("non_field_errors" in data) {
        const errors =
          (data as {
            non_field_errors: unknown;
          }).non_field_errors;

        if (Array.isArray(errors)) {
          message = errors.join(", ");
        }
      }
    }

    throw new ApiError(
      message,
      response.status,
      data
    );
  }

  return data as T;
}