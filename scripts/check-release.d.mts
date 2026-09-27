export type ReleaseReadinessConfig = {
  launchReady?: string;
  siteUrl?: string;
  contentApproved: boolean;
  contactGatewayVerified: boolean;
  trustedHosting: boolean;
  databaseUrlValid: boolean;
  databaseKeyValid: boolean;
  emailKeyValid: boolean;
  senderValid: boolean;
  recipientValid: boolean;
  rateSecretValid: boolean;
  cronSecretValid: boolean;
};
export function evaluateReleaseReadiness(config: ReleaseReadinessConfig): { ready: boolean; findings: string[] };
export function getPreviewReleaseConfig(env?: NodeJS.ProcessEnv): ReleaseReadinessConfig;
export function assertLaunchBuildReadiness(env?: NodeJS.ProcessEnv): void;
