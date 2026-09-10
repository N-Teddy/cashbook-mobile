export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id: string;
  email: string;
  providers: string[];
  emailVerified: boolean;
  profileCompleted: boolean;
}

export interface AuthResponsePayload {
  user: AuthUser;
  tokens?: AuthTokens;
  hasProfiles: boolean;
  hasAccounts?: boolean;
  defaultProfileId?: string;
  requiresOtp?: boolean;
}

export interface AuthSessionState {
  user: AuthUser | null;
  activeProfileId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
