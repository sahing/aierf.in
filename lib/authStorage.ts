export interface AdminSession {
  token: string;
  user: {
    username: string;
    role: string;
    name: string;
    email: string;
    authenticatedAt: string;
  };
}

const AUTH_KEYS = {
  SESSION: 'aierf_admin_session_v1',
  CUSTOM_PASSWORD: 'aierf_custom_admin_password_v1',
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
  } catch (e) {
    console.error('Failed to save custom admin password', e);
  }
};
