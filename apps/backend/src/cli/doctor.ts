/**
 * CLI: doctor command
 * Verifies system requirements and dependencies for DevMentorAI server.
 */

import fs from 'node:fs';
import net from 'node:net';
import { DEFAULT_CONFIG } from '@devmentorai/shared';
import { CopilotClient, RuntimeConnection } from '@github/copilot-sdk';
import { DATA_DIR, IMAGES_DIR, LOG_DIR } from '../lib/paths.js';
import { buildCopilotRuntimeEnv, resolveCopilotCliPath } from '../services/copilot.service.js';

const DEFAULT_PORT = DEFAULT_CONFIG.DEFAULT_PORT;

interface CheckResult {
  name: string;
  status: 'pass' | 'warn' | 'fail';
  message: string;
}

export async function doctorCommand(): Promise<void> {
  console.log('\n🔍 DevMentorAI Server Doctor\n');

  const checks: CheckResult[] = [
    checkNodeVersion(),
    checkDataDirectory(),
    await checkPort(DEFAULT_PORT),
    await checkCopilotRuntime(),
  ];

  // Display results
  let hasFailure = false;
  for (const check of checks) {
    const icon = getStatusIcon(check.status);
    console.log(`  ${icon} ${check.name}: ${check.message}`);
    if (check.status === 'fail') hasFailure = true;
  }

  console.log('');
  if (hasFailure) {
    console.log('  Some checks failed. Please fix the issues above.\n');
    process.exit(1);
  } else {
    console.log('  All checks passed! The server is ready to run.\n');
  }
}

function getStatusIcon(status: CheckResult['status']): string {
  if (status === 'pass') return '✓';
  if (status === 'warn') return '⚠';
  return '✗';
}

function checkNodeVersion(): CheckResult {
  const version = process.version;
  const [major, minor] = version
    .slice(1)
    .split('.')
    .map((part) => Number.parseInt(part, 10));

  if (major > 22 || (major === 22 && minor >= 12)) {
    return { name: 'Node.js', status: 'pass', message: `${version} (>= 22.12 required)` };
  }
  return { name: 'Node.js', status: 'fail', message: `${version} — Node.js >= 22.12 is required` };
}

function checkDataDirectory(): CheckResult {
  const dirs = [DATA_DIR, LOG_DIR, IMAGES_DIR];
  const missing: string[] = [];

  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      missing.push(dir);
    }
  }

  if (missing.length === 0) {
    return { name: 'Data directory', status: 'pass', message: DATA_DIR };
  }

  // Try to create missing dirs
  try {
    for (const dir of missing) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return { name: 'Data directory', status: 'pass', message: `${DATA_DIR} (created)` };
  } catch (err) {
    return { name: 'Data directory', status: 'fail', message: `Cannot create ${DATA_DIR}: ${err}` };
  }
}

function checkPort(port: number): Promise<CheckResult> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        resolve({
          name: `Port ${port}`,
          status: 'warn',
          message: `Port ${port} is in use (server may already be running)`,
        });
      } else {
        resolve({
          name: `Port ${port}`,
          status: 'fail',
          message: `Cannot bind port ${port}: ${err.message}`,
        });
      }
    });
    server.once('listening', () => {
      server.close(() => {
        resolve({ name: `Port ${port}`, status: 'pass', message: `Port ${port} is available` });
      });
    });
    server.listen(port, '127.0.0.1');
  });
}

async function checkCopilotRuntime(): Promise<CheckResult> {
  let client: CopilotClient | null = null;

  try {
    const cliPath = resolveCopilotCliPath();
    client = new CopilotClient({
      useLoggedInUser: true,
      env: buildCopilotRuntimeEnv(),
      connection: cliPath ? RuntimeConnection.forStdio({ path: cliPath }) : undefined,
      logLevel: 'none',
    });

    await client.start();
    const status = await client.getStatus();
    const auth = await client.getAuthStatus().catch(() => null);
    const versionMessage = `${status.version} (protocol ${status.protocolVersion})`;

    if (auth?.isAuthenticated) {
      const account = auth.login ? ` as @${auth.login}` : '';
      const authType = auth.authType ? ` via ${auth.authType}` : '';
      return {
        name: 'Copilot runtime',
        status: 'pass',
        message: `${versionMessage}, authenticated${account}${authType}`,
      };
    }

    return {
      name: 'Copilot runtime',
      status: 'warn',
      message: `${versionMessage}, not authenticated${auth?.statusMessage ? `: ${auth.statusMessage}` : ''}`,
    };
  } catch (error) {
    return {
      name: 'Copilot runtime',
      status: 'fail',
      message: error instanceof Error ? error.message : String(error),
    };
  } finally {
    if (client) {
      await client.forceStop().catch(() => {});
    }
  }
}
