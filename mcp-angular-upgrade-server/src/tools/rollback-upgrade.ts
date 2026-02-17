/**
 * Tool: rollback_upgrade
 * Rollback to previous checkpoint
 */
import { executeCommand } from '../utils/exec.js';

export const rollbackUpgradeTool = {
  name: 'rollback_upgrade',
  description: 'Rollback Angular upgrade to previous checkpoint',
  inputSchema: {
    type: 'object',
    properties: {
      projectPath: {
        type: 'string',
        description: 'Path to Angular project',
      },
      checkpoint: {
        type: 'string',
        description: 'Checkpoint tag or commit to rollback to',
      },
      reinstallDependencies: {
        type: 'boolean',
        default: true,
        description: 'Run npm install after rollback',
      },
    },
    required: ['checkpoint'],
  },
};

export async function rollbackUpgrade(args: any) {
  const {
    projectPath = process.cwd(),
    checkpoint,
    reinstallDependencies = true,
  } = args;

  try {
    // Check for uncommitted changes
    const statusResult = await executeCommand('git status --porcelain', { cwd: projectPath });
    if (statusResult.stdout.trim()) {
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            error: 'Uncommitted changes detected. Commit or stash changes before rollback.',
            uncommittedFiles: statusResult.stdout.split('\n').slice(0, 10),
          }, null, 2),
        }],
        isError: true,
      };
    }

    // Checkout checkpoint
    const checkoutResult = await executeCommand(`git checkout ${checkpoint}`, {
      cwd: projectPath,
    });

    if (!checkoutResult.success) {
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            error: `Failed to checkout checkpoint: ${checkoutResult.stderr}`,
          }, null, 2),
        }],
        isError: true,
      };
    }

    // Reinstall dependencies if requested
    if (reinstallDependencies) {
      console.log('Reinstalling dependencies...');
      const installResult = await executeCommand('npm install', {
        cwd: projectPath,
        timeout: 180000, // 3 minutes
      });

      if (!installResult.success) {
        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              warning: 'Rollback successful but npm install failed',
              error: installResult.stderr,
            }, null, 2),
          }],
        };
      }
    }

    // Get version info
    const commitResult = await executeCommand('git rev-parse HEAD', { cwd: projectPath });
    const commit = commitResult.stdout.trim().substring(0, 8);

    const restoredFiles = [
      'package.json',
      'package-lock.json',
      'src/**/*.ts',
      'src/**/*.scss',
    ];

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          rolledBackTo: {
            checkpoint,
            commit,
          },
          restoredFiles,
          dependenciesReinstalled: reinstallDependencies,
          message: `Successfully rolled back to ${checkpoint}`,
          nextSteps: [
            'Verify build works: npm run build',
            'Check application: npm start',
          ],
        }, null, 2),
      }],
    };
  } catch (error: any) {
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          error: `Failed to rollback: ${error.message}`,
        }, null, 2),
      }],
      isError: true,
    };
  }
}
