"use client";

export const SESSION_EXPIRED_EVENT = "session-expired";

type ApiFetchInit = RequestInit & { retryOn401?: boolean };

async function tryRefreshSession(): Promise<boolean> {
  try {
    const res = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function apiFetch(input: string, init: ApiFetchInit = {}): Promise<Response> {
  const { retryOn401 = true, ...reqInit } = init;
  const response = await fetch(input, {
    credentials: "include",
    ...reqInit,
  });
  if (response.status !== 401 || !retryOn401) {
    return response;
  }

  const refreshed = await tryRefreshSession();
  if (!refreshed) {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
    }
    return response;
  }

  return fetch(input, {
    credentials: "include",
    ...reqInit,
  });
}

