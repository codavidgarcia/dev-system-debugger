// Shared types for Augment Companion

export interface AugmentLogEntry {
  timestamp: Date;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
  duration?: number;
  category?: string;
}

export interface PerformanceStats {
  avgResponseTime: number;
  slowRequests: number;
  totalRequests: number;
  lastResponseTime: number;
  status: 'healthy' | 'degraded' | 'unhealthy';
  errorCount: number;
  warningCount: number;
}

export interface SystemInfo {
  os: string;
  arch: string;
  memory: string;
  vscode: string;
  augment?: string;
  augmentChannel?: string;
}

export interface IssueReport {
  title: string;
  description: string;
  systemInfo: SystemInfo;
  augmentLogs: string[];
  augmentConfig: any;
  performanceStats: PerformanceStats;
  steps: string[];
  timestamp: Date;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  score: number;
  issues: string[];
  recommendations: string[];
}

