/**
 * Tool: run_angular_update
 * Execute Angular CLI update command
 */
import { executeCommandStreaming } from '../utils/exec.js';
import { parseBreakingChanges, parsePackageUpdates } from '../utils/angular-utils.js';

export const runAngularUpdateTool = {
  name: 'run_angular_update',
  description: 'Run ng update to upgrade Angular packages to target version',
  inputSchema: {
    type: 'object',
    properties: {
      packages: {
        type: 'array',
        items: {
          type: 'string',
        },
        description: 'Packages to update (e.g., ["@angular/core@18", "@angular/cli@18"])',
      },
      projectPath: {
        type: 'string',
        description: 'Path to Angular project',
      },
      force: {
        type: 'boolean',
        default: false,
        description: 'Force update (use with caution)',
      },
      allowDirty: {
        type: 'boolean',
        default: false,
        description: 'Allow update with uncommitted changes',
      },
      dryRun: {
        type: 'boolean',
        default: false,
        description: 'Perform a dry run without making changes',
      },
    },
    required: ['packages'],
  },
};

export async function runAngularUpdate(args: any) {
  const {
    packages,
    projectPath = process.cwd(),
    force = false,
    allowDirty = false,
    dryRun = false,
  } = args;

  try {
    // Build command
    const ngArgs = ['update', ...packages];
    if (force) ngArgs.push('--force');
    if (allowDirty) ngArgs.push('--allow-dirty');
    if (dryRun) ngArgs.push('--dry-run');

    console.log(`Running: ng ${ngArgs.join(' ')}`);

    // Execute ng update
    const result = await executeCommandStreaming('ng', ngArgs, {
      cwd: projectPath,
      onStdout: (data) => {
        // Stream output for progress tracking
        console.log(data);
      },
      onStderr: (data) => {
        console.error(data);
      },
    });

    if (!result.success) {
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            success: false,
            error: result.stderr || result.stdout,
            exitCode: result.exitCode,
          }, null, 2),
        }],
        isError: true,
      };
    }

    // Parse output
    const packagesUpdated = parsePackageUpdates(result.stdout);
    const migrationsRun = parseBreakingChanges(result.stdout);

    // Extract warnings
    const warnings: string[] = [];
    if (result.stdout.includes('TypeScript')) {
      warnings.push('TypeScript version may need manual update');
    }
    if (result.stdout.includes('peer dependencies')) {
      warnings.push('Peer dependency warnings detected');
    }

    const response = {
      success: true,
      packagesUpdated,
      migrationsRun: migrationsRun.map(m => m.change),
      warnings,
      nextSteps: [
        'Run npm install to ensure all dependencies are updated',
        'Test build with npm run build',
        'Run tests with npm test',
      ],
      output: result.stdout.substring(0, 500), // First 500 chars for context
    };

    return {
      content: [{
        type: 'text',
        text: JSON.stringify(response, null, 2),
      }],
    };
  } catch (error: any) {
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          error: `Failed to run ng update: ${error.message}`,
        }, null, 2),
      }],
      isError: true,
    };
  }
}
