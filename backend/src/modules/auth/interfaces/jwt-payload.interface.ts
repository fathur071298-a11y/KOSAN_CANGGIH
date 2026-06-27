export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  roleType: string;
  tenantId?: string;
  iat?: number;
  exp?: number;
}

export interface JwtPayloadWithRt extends JwtPayload {
  refreshToken: string;
}
