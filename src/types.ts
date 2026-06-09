export interface Env {
  EMAIL_RESULTS: KVNamespace;
  PENDING_VERIFICATIONS: KVNamespace;
  API_USAGE: KVNamespace;
  DB: D1Database;
  API_BASE_URL: string;
  EMAIL_FROM: string;
  RESEND_API_KEY: string;
  JWT_SECRET: string;
}

/** Authenticated user resolved from a session token. */
export interface AuthUser {
  id: number;
  email: string;
  name: string;
}

export interface Variables {
  /** Set by authMiddleware for session-authenticated (SaaS) routes. */
  user?: AuthUser;
  /** Set by apiKeyMiddleware for API-key-authenticated routes. */
  apiKey?: any;
}

interface DnsRecord {
  name: string;
  type: number;
  TTL: number;
  data: string;
}

export interface DnsResponse {
  Status: number;
  TC: boolean;
  RD: boolean;
  RA: boolean;
  AD: boolean;
  CD: boolean;
  Question: Array<{ name: string; type: number }>;
  Answer?: Array<DnsRecord>;
}
