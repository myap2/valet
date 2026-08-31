export type ReleaseReadinessConfig = {
  launchReady?: string;
  siteUrl?: string;
  placeholderBranding: boolean;
  quoteGatewayReady: boolean;
  contactGatewayReady: boolean;
};

export function evaluateReleaseReadiness(config: ReleaseReadinessConfig): { ready: boolean; findings: string[] };
export function getPreviewReleaseConfig(env?: NodeJS.ProcessEnv): ReleaseReadinessConfig;
export function assertLaunchBuildReadiness(env?: NodeJS.ProcessEnv): void;
