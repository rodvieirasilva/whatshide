import type { BuildInfo } from './types';

export function getBuildInfo(): BuildInfo {
  const repoUrl = __REPO_URL__.replace(/\/+$/, '');
  const commitUrl =
    __GIT_COMMIT_FULL__ && __GIT_COMMIT_FULL__ !== 'unknown'
      ? `${repoUrl}/commit/${__GIT_COMMIT_FULL__}`
      : repoUrl;

  const releaseUrl = `${repoUrl}/releases/tag/v${__APP_VERSION__}`;

  return {
    version: __APP_VERSION__,
    commitShort: __GIT_COMMIT_SHORT__,
    commitFull: __GIT_COMMIT_FULL__,
    timestamp: __BUILD_TIMESTAMP__,
    repoUrl,
    commitUrl,
    releaseUrl,
  };
}

export function formatBuildLabel(info: BuildInfo): string {
  const datePart = info.timestamp.replace('T', ' ').replace(/\.\d+Z$/, ' UTC');
  return `v${info.version} · ${info.commitShort} · ${datePart}`;
}
