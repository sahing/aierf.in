export interface AdminSession {
  token: string;
  user: {
    username: string;
    role: string;
    name: string;
    email: string;
    authenticatedAt: string;
    mustChangePassword?: boolean;
  };
}

const AUTH_KEYS = {
  SESSION: 'clc_admin_session_v1',
  CUSTOM_USERNAME: 'clc_custom_admin_username_v1',
  CUSTOM_PASSWORD: 'clc_custom_admin_password_v1',
  PASSWORD_CHANGED: 'clc_admin_password_changed_v1',
};

export const getAdminSession = (): AdminSession | null => {
  if (typeof window === 'undefined') return null;
  try {
    const item = localStorage.getItem(AUTH_KEYS.SESSION);
    if (!item) return null;
    return JSON.parse(item);
  } catch (e) {
    console.error('Failed to load admin session', e);
    return null;
  }
};

export const saveAdminSession = (session: AdminSession): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(session));
  } catch (e) {
    console.error('Failed to save admin session', e);
  }
};

export const clearAdminSession = (): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(AUTH_KEYS.SESSION);
  } catch (e) {
    console.error('Failed to clear admin session', e);
  }
};

export const getCustomAdminUsername = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(AUTH_KEYS.CUSTOM_USERNAME);
  } catch (e) {
    return null;
  }
};

export const setCustomAdminUsername = (newUsername: string): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AUTH_KEYS.CUSTOM_USERNAME, newUsername);
  } catch (e) {
    console.error('Failed to save custom admin username', e);
  }
};

export const getCustomAdminPassword = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(AUTH_KEYS.CUSTOM_PASSWORD);
  } catch (e) {
    return null;
  }
};

export const setCustomAdminPassword = (newPassword: string): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AUTH_KEYS.CUSTOM_PASSWORD, newPassword);
    localStorage.setItem(AUTH_KEYS.PASSWORD_CHANGED, 'true');
  } catch (e) {
    console.error('Failed to save custom admin password', e);
  }
};

export const isPasswordChanged = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(AUTH_KEYS.PASSWORD_CHANGED) === 'true';
  } catch (e) {
    return false;
  }
};

export const getAuthHeaders = (): Record<string, string> => {
  const session = getAdminSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (session?.token) {
    headers['Authorization'] = `Bearer ${session.token}`;
  }
  return headers;
};
