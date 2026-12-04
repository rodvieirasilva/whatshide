import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

interface PackageJson {
  version: string;
  repository?: { url?: string };
}

function safeGit(command: string, fallback: string): string {
  try {
    return execSync(command, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return fallback;
  }
}

export function getOutDir(mode: string): string {
  return mode === 'test' ? resolve(__dirname, 'dist-test') : resolve(__dirname, 'dist');
}

export function getBuildDefines(mode: string): Record<string, string> {
  const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf8')) as PackageJson;
  const fullSha = process.env.GITHUB_SHA || safeGit('git rev-parse HEAD', 'unknown');
  const shortSha = fullSha === 'unknown' ? 'dev' : fullSha.slice(0, 7);
  const timestamp = process.env.BUILD_TIMESTAMP || new Date().toISOString();
  const repoUrl = pkg.repository?.url || 'https://github.com/rodvieirasilva/whatshide';
  const includeTestIds = mode !== 'production';

  return {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __GIT_COMMIT_SHORT__: JSON.stringify(shortSha),
    __GIT_COMMIT_FULL__: JSON.stringify(fullSha),
    __BUILD_TIMESTAMP__: JSON.stringify(timestamp),
    __REPO_URL__: JSON.stringify(repoUrl),
    __INCLUDE_TEST_IDS__: JSON.stringify(includeTestIds),
  };
}

export function stripTestIdsPlugin(mode: string): Plugin {
  return {
    name: 'whatshide-strip-testids',
    transformIndexHtml(html: string): string {
      if (mode !== 'production') {
        return html;
      }
      return html.replace(/\s+data-testid=(?:"[^"]*"|'[^']*')/g, '');
    },
  };
}
