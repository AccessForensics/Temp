import { isPrototypeMode, getApiBaseUrl } from './config';

export class BackendRouteNotImplemented extends Error {
  route: string;
  feature: string;
  constructor(feature: string, route: string) {
    super(`${feature} requires backend route ${route}`);
    this.name = 'BackendRouteNotImplemented';
    this.feature = feature;
    this.route = route;
  }
}

export class HTTPError extends Error {
  status: number;
  statusText: string;
  body: any;
  constructor(status: number, statusText: string, body: any) {
    super(`HTTP Error ${status}: ${statusText}`);
    this.name = 'HTTPError';
    this.status = status;
    this.statusText = statusText;
    this.body = body;
  }
}

let isRefreshing = false;
let sessionGeneration = 0;

export type RefreshSubscriber = {
  resolve: (token: string) => void;
  reject: (error: HTTPError) => void;
};

let refreshSubscribers: RefreshSubscriber[] = [];

export function clearLocalSessionSecrets(): void {
  sessionGeneration += 1;
  const error = new HTTPError(401, 'Unauthorized - Session cleared', null);
  rejectRefreshSubscribers(error);

  try {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined' && localStorage) {
      localStorage.removeItem('nb_access_token');
      localStorage.removeItem('nb_refresh_token');
    }
  } catch (err) {
    // If window or localStorage is unavailable, do not throw.
  }
  isRefreshing = false;
}

function subscribeTokenRefresh(
  resolve: (token: string) => void,
  reject: (error: HTTPError) => void
) {
  refreshSubscribers.push({ resolve, reject });
}

function onRefreshed(token: string) {
  const subscribers = [...refreshSubscribers];
  refreshSubscribers = [];
  subscribers.forEach((sub) => {
    try {
      sub.resolve(token);
    } catch (err) {
      // One subscriber throwing must not prevent other subscribers from settling
    }
  });
}

function rejectRefreshSubscribers(error: HTTPError): void {
  const subscribers = [...refreshSubscribers];
  refreshSubscribers = [];
  subscribers.forEach((sub) => {
    try {
      sub.reject(error);
    } catch (err) {
      // One callback failure must not prevent the others from being rejected
    }
  });
}

export async function request<Res>(
  endpoint: string,
  method: string,
  body?: any,
  options: { isAuthRefresh?: boolean } = {}
): Promise<Res> {
  if (isPrototypeMode()) {
    throw new Error('backendClient request should not be called in prototype mode');
  }

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new Error('VITE_NOTEBOX_API_BASE_URL is required in production mode.');
  }

  const url = `${baseUrl}/v1/${endpoint.replace(/^\//, '')}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const token = localStorage.getItem('nb_access_token');
  const requestGeneration = sessionGeneration;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const fetchOptions: RequestInit = {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  };

  const response = await fetch(url, fetchOptions);

  if (
    token &&
    requestGeneration !== sessionGeneration
  ) {
    throw new HTTPError(
      401,
      'Unauthorized - Session was cleared',
      null
    );
  }

  if (response.status === 401 && !options.isAuthRefresh && token) {
    if (!isRefreshing) {
      isRefreshing = true;
      const refreshGeneration = sessionGeneration;
      try {
        const refreshResponse = await fetch(`${baseUrl}/v1/auth/refresh`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!refreshResponse.ok) {
          throw new Error('Token refresh failed');
        }

        const data = await refreshResponse.json();
        const newToken = data.accessToken || data.token || data.data?.accessToken || data.data?.token;

        if (refreshGeneration !== sessionGeneration) {
          throw new HTTPError(
            401,
            'Unauthorized - Session was cleared',
            null
          );
        }

        if (newToken) {
          localStorage.setItem('nb_access_token', newToken);
          onRefreshed(newToken);
          isRefreshing = false;
          return await request<Res>(endpoint, method, body, options);
        } else {
          throw new Error('No token returned in refresh response');
        }
      } catch (err) {
        clearLocalSessionSecrets();
        let normalizedError: HTTPError;
        if (err instanceof HTTPError) {
          normalizedError = err;
        } else {
          normalizedError = new HTTPError(401, 'Unauthorized - Session expired', null);
        }
        // Let's dispatch a custom event to notify App.tsx to trigger sign out
        window.dispatchEvent(new Event('nb_session_expired'));
        throw normalizedError;
      }
    } else {
      // Queue only concurrent requests
      return new Promise<Res>((resolve, reject) => {
        subscribeTokenRefresh(
          (newToken) => {
            request<Res>(endpoint, method, body, options)
              .then(resolve)
              .catch(reject);
          },
          (error) => {
            reject(error);
          }
        );
      });
    }
  }

  if (!response.ok) {
    const errBody = await response.json().catch(() => null);
    throw new HTTPError(response.status, response.statusText, errBody);
  }

  return response.json();
}
