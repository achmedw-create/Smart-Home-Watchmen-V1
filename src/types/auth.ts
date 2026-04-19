export type AuthMeResponse = {
  authenticated: boolean;
  user: { email: string; name?: string; picture?: string } | null;
  driveAppData: boolean;
  googleConfigured: boolean;
};
