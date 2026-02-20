/**
 * Tool: run_angular_update
 * Execute Angular CLI update command
 */
import { executeCommandStreaming } from '../utils/exec.js';
import { parseBreakingChanges, parsePackageUpdates } from '../utils/angular-utils.js';
import { classifyError, mcpError } from '../utils/mcp-error.js';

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
      const output = result.stderr || result.stdout;
      const lowerOutput = output.toLowerCase();

      // Peer/version conflict — agent must resolve manually, not retry blindly
      if (lowerOutput.includes('peer dep') || lowerOutput.includes('incompatible peer') || lowerOutput.includes('conflict')) {
        return mcpError({
          errorCode: 'DEPENDENCY_CONFLICT',
          errorCategory: 'BUSINESS',
          message: 'ng update failed due to dependency conflicts. Manual resolution is required.',
          retryable: false,
          suggestedAction: 'Run analyze_upgrade_compatibility to identify conflicting packages, resolve them, then retry.',
          context: { packages, exitCode: result.exitCode, output: output.substring(0, 500) },
        });
      }

      // Network failure fetching packages — transient, safe to retry
      if (lowerOutput.includes('econnrefused') || lowerOutput.includes('network') || lowerOutput.includes('etimedout')) {
        return mcpError({
          errorCode: 'NETWORK_ERROR',
          errorCategory: 'TRANSIENT',
          message: 'ng update failed due to a network error while fetching packages.',
          retryable: true,
          retryAfterMs: 10000,
          suggestedAction: 'Check network connectivity and retry.',
          context: { packages, exitCode: result.exitCode },
        });
      }

      // Uncommitted changes blocking the update
      if (lowerOutput.includes('uncommitted changes') || lowerOutput.includes('working tree')) {
        return mcpError({
          errorCode: 'UNCOMMITTED_CHANGES',
          errorCategory: 'BUSINESS',
          message: 'ng update requires a clean working tree. Commit or stash your changes first.',
          retryable: false,
          suggestedAction: 'Run create_upgrade_checkpoint to save state, then retry with allowDirty: true or commit changes.',
          context: { packages, exitCode: result.exitCode },
        });
      }

      // General execution failure
      return mcpError({
        errorCode: 'NG_UPDATE_FAILED',
        errorCategory: 'EXECUTION',
        message: `ng update exited with code ${result.exitCode}.`,
        retryable: false,
        suggestedAction: 'Inspect the output for specific errors. Consider running with dryRun: true first.',
        context: { packages, exitCode: result.exitCode, output: output.substring(0, 500) },
      });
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
  } catch (error: unknown) {
    return mcpError(classifyError(error, 'run_angular_update', { packages, projectPath }));
  }
}
