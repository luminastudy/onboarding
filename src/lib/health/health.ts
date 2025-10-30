interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: Date;
  service: string;
  version: string;
  uptime: number;
}

interface DependencyCheck {
  name: string;
  status: 'healthy' | 'unhealthy' | 'degraded';
  responseTime?: number;
  message?: string;
}

interface ReadinessStatus {
  status: 'ready' | 'not_ready';
  checks: DependencyCheck[];
  timestamp: Date;
}

const SERVICE_START_TIME = Date.now();

export function getHealthStatus(): HealthStatus {
  const uptime = Date.now() - SERVICE_START_TIME;

  return {
    status: 'healthy',
    timestamp: new Date(),
    service: 'onboarding-service',
    version: process.env.npm_package_version || '0.1.0',
    uptime: Math.floor(uptime / 1000), // uptime in seconds
  };
}

export async function getReadinessStatus(): Promise<ReadinessStatus> {
  const checks: DependencyCheck[] = [
    {
      name: 'service',
      status: 'healthy',
      message: 'Service is running',
    },
  ];

  // All checks must be healthy or degraded for ready status
  const isReady = checks.every(
    (check) => check.status === 'healthy' || check.status === 'degraded'
  );

  return {
    status: isReady ? 'ready' : 'not_ready',
    checks,
    timestamp: new Date(),
  };
}
