/**
 * Tool: analyze_upgrade_compatibility
 * Analyze compatibility issues for upgrading to target version
 */
import { getAngularVersion, getCompatibilityInfo } from '../utils/angular-utils.js';
import { readPackageJson } from '../utils/file-utils.js';

export const analyzeUpgradeCompatibilityTool = {
  name: 'analyze_upgrade_compatibility',
  description: 'Analyze compatibility issues and breaking changes for upgrading Angular to a target version',
  inputSchema: {
    type: 'object',
    properties: {
      targetVersion: {
        type: 'string',
        description: 'Target Angular version (e.g., "18", "19")',
      },
      projectPath: {
        type: 'string',
        description: 'Path to Angular project',
      },
      checkDependencies: {
        type: 'boolean',
        default: true,
        description: 'Check third-party dependency compatibility',
      },
    },
    required: ['targetVersion'],
  },
};

export async function analyzeUpgradeCompatibility(args: any) {
  const { targetVersion, projectPath = process.cwd(), checkDependencies = true } = args;

  try {
    const targetMajor = parseInt(targetVersion);
    const currentVersion = await getAngularVersion(projectPath);

    if (!currentVersion) {
      throw new Error('Could not determine current Angular version');
    }

    const currentMajor = parseInt(currentVersion.split('.')[0]);

    // Get compatibility requirements
    const requirements = getCompatibilityInfo(targetMajor);

    // Check for breaking changes based on version
    const breakingChanges: any[] = [];
    const incompatibleDependencies: any[] = [];

    // Angular 18+ breaking changes
    if (targetMajor >= 18 && currentMajor < 18) {
      breakingChanges.push({
        package: '@angular/material',
        change: 'Theming API updated to M3 (Material Design 3)',
        severity: 'high',
        fixAvailable: true,
        documentation: 'https://material.angular.io/guide/theming',
      });
    }

    // Angular 17+ breaking changes
    if (targetMajor >= 17 && currentMajor < 17) {
      breakingChanges.push({
        package: '@angular/core',
        change: 'New control flow syntax (@if, @for, @switch) recommended',
        severity: 'medium',
        fixAvailable: true,
        documentation: 'https://angular.dev/guide/templates/control-flow',
      });
    }

    // Check dependencies if requested
    if (checkDependencies) {
      const packageJson = await readPackageJson(projectPath);
      if (packageJson) {
        const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };

        // Check ng2-charts compatibility
        if (allDeps['ng2-charts'] && targetMajor >= 18) {
          const ng2ChartsVersion = allDeps['ng2-charts'].replace(/[~^>=<]/g, '');
          const majorVersion = parseInt(ng2ChartsVersion.split('.')[0]);

          if (majorVersion < 6) {
            incompatibleDependencies.push({
              name: 'ng2-charts',
              currentVersion: ng2ChartsVersion,
              status: 'potentially incompatible',
              severity: 'medium',
              suggestions: [
                {
                  option: 'Upgrade to ng2-charts@latest',
                  confidence: 'medium',
                },
                {
                  option: 'Migrate to @swimlane/ngx-charts',
                  confidence: 'high',
                  effort: 'medium',
                },
                {
                  option: 'Use Chart.js directly',
                  confidence: 'medium',
                  effort: 'high',
                },
              ],
            });
          }
        }
      }
    }

    // Calculate risk level
    let risk = 'low';
    if (incompatibleDependencies.length > 0) risk = 'medium';
    if (breakingChanges.some(c => c.severity === 'high')) risk = 'high';

    // Estimate time
    const versionDiff = targetMajor - currentMajor;
    const baseTime = 30;
    const timePerVersion = 15;
    const estimatedTime = `${baseTime + (versionDiff * timePerVersion)}-${baseTime + (versionDiff * timePerVersion) + 30} minutes`;

    const result = {
      compatible: incompatibleDependencies.filter(d => d.status === 'incompatible').length === 0,
      currentVersion,
      targetVersion: `${targetMajor}.x.x`,
      breakingChanges,
      incompatibleDependencies,
      requiredUpdates: {
        typescript: requirements.typescriptVersion,
        'zone.js': requirements.zoneJsVersion,
        node: requirements.nodeVersion,
      },
      estimatedTime,
      risk,
    };

    return {
      content: [{
        type: 'text',
        text: JSON.stringify(result, null, 2),
      }],
    };
  } catch (error: any) {
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          error: `Failed to analyze compatibility: ${error.message}`,
        }, null, 2),
      }],
      isError: true,
    };
  }
}
