export interface ApiResult {
  ok?: boolean;
  code?: number;
  command?: string;
  data?: unknown;
  stderr?: string;
  detail?: string;
}

export interface SessionInfo {
  ok: boolean;
  username: string;
}

export interface HealthInfo {
  ok: boolean;
  admin_username: string;
  skill_dir: string;
  cli_exists: boolean;
}

