export const API_ROUTES = {
  AUTH: {
    ADMIN_SIGNIN: "auth/admin/signin",
    CUSTOMER_SIGNIN: "auth/customer/signin",
    CUSTOMER_SIGNUP: "auth/customer/signup",
    CUSTOMER_FORGOT_PASSWORD: "auth/customer/forgot-password",
    REFRESH: "auth/refresh",
    GOOGLE: "auth/google",
    GOOGLE_CALLBACK: "auth/google/callback",
    LOGOUT: "auth/logout",
  },
  HEALTH: "health",
} as const;

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

export const MONGOOSE_CONNECTION = "MONGOOSE_CONNECTION";
