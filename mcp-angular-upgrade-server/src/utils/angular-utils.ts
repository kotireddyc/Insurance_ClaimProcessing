/**
 * Angular-specific utility functions
 */
import { executeCommand } from './exec.js';
import { readPackageJson } from './file-utils.js';

/**
 * Get Angular version from package.json
 */
export async function getAngularVersion(projectPath: string): Promise<string | null> {
  const packageJson = await readPackageJson(projectPath);
  if (!packageJson) return null;

  const coreVersion = packageJson.dependencies?.['@angular/core'] ||
                     packageJson.devDependencies?.['@angular/core'];

  if (!coreVersion) return null;

  // Remove semver characters (~, ^, etc.)
  return coreVersion.replace(/[~^>=<]/g, '');
}

/**
 * Get all @angular/* package versions
 */
export async function getAllAngularPackages(projectPath: string): Promise<Record<string, string>> {
  const packageJson = await readPackageJson(projectPath);
  if (!packageJson) return {};

  const packages: Record<string, string> = {};

  const allDeps = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  };

  for (const [name, version] of Object.entries(allDeps)) {
    if (name.startsWith('@angular/')) {
      packages[name] = (version as string).replace(/[~^>=<]/g, '');
    }
  }

  // Add TypeScript and zone.js
  if (allDeps['typescript']) {
    packages['typescript'] = (allDeps['typescript'] as string).replace(/[~^>=<]/g, '');
  }
  if (allDeps['zone.js']) {
    packages['zone.js'] = (allDeps['zone.js'] as string).replace(/[~^>=<]/g, '');
  }

  return packages;
}

/**
 * Get Node and npm versions
 */
export async function getNodeNpmVersions(): Promise<{ node: string; npm: string }> {
  const nodeResult = await executeCommand('node --version');
  const npmResult = await executeCommand('npm --version');

  return {
    node: nodeResult.stdout.trim().replace('v', ''),
    npm: npmResult.stdout.trim(),
  };
}

/**
 * Get Angular CLI version
 */
export async function getCliVersion(): Promise<string> {
  const result = await executeCommand('ng version');
  const match = result.stdout.match(/Angular CLI:\s+(\d+\.\d+\.\d+)/);
  return match ? match[1] : 'unknown';
}

/**
 * Parse breaking changes from Angular update output
 */
export function parseBreakingChanges(output: string): Array<{
  package: string;
  change: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}> {
  const changes: Array<{
    package: string;
    change: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
  }> = [];

  // Look for migration messages
  const migrationPattern = /Migration completed|Updates?\s+(.+)/g;
  let match;

  while ((match = migrationPattern.exec(output)) !== null) {
    if (match[1]) {
      changes.push({
        package: '@angular/core',
        change: match[1],
        severity: 'medium',
      });
    }
  }

  return changes;
}

/**
 * Extract package updates from ng update output
 */
export function parsePackageUpdates(output: string): string[] {
  const updates: string[] = [];
  const pattern = /Updating package\.json with dependency (.+?) @ "(.+?)" \(was "(.+?)"\)/g;
  let match;

  while ((match = pattern.exec(output)) !== null) {
    updates.push(`${match[1]}: ${match[3]} → ${match[2]}`);
  }

  return updates;
}

/**
 * Determine Angular major version compatibility
 */
export function getCompatibilityInfo(targetVersion: number): {
  typescriptVersion: string;
  zoneJsVersion: string;
  nodeVersion: string;
} {
  const compatibility: Record<number, any> = {
    17: {
      typescriptVersion: '~5.2.0',
      zoneJsVersion: '~0.14.2',
      nodeVersion: '18.19.1+',
    },
    18: {
      typescriptVersion: '~5.4.0',
      zoneJsVersion: '~0.14.2',
      nodeVersion: '18.19.1+',
    },
    19: {
      typescriptVersion: '~5.5.0',
      zoneJsVersion: '~0.15.0',
      nodeVersion: '20.11.0+',
    },
  };

  return compatibility[targetVersion] || compatibility[19];
}
