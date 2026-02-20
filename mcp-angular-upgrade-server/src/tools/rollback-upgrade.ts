/**
 * Tool: rollback_upgrade
 * Rollback to previous checkpoint
 */
import { executeCommand } from '../utils/exec.js';
import { classifyError, mcpError } from '../utils/mcp-error.js';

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
    // Check for uncommitted changes — BUSINESS: user must act before proceeding
    const statusResult = await executeCommand('git status --porcelain', { cwd: projectPath });
    if (statusResult.stdout.trim()) {
      return mcpError({
        errorCode: 'UNCOMMITTED_CHANGES',
        errorCategory: 'BUSINESS',
        message: 'Rollback blocked: uncommitted changes detected in the working tree.',
        retryable: false,
        suggestedAction: 'Commit or stash your changes with "git stash", then retry rollback.',
        context: {
          uncommittedFiles: statusResult.stdout.split('\n').filter(Boolean).slice(0, 10),
        },
      });
    }

    // Checkout checkpoint
    const checkoutResult = await executeCommand(`git checkout ${checkpoint}`, {
      cwd: projectPath,
    });

    if (!checkoutResult.success) {
      const stderr = checkoutResult.stderr ?? '';
      // "did not match any" means the tag/commit doesn't exist — VALIDATION
      const isUnknownRef = stderr.includes('did not match') || stderr.includes('unknown revision');
      return mcpError({
        errorCode: isUnknownRef ? 'CHECKPOINT_NOT_FOUND' : 'GIT_CHECKOUT_FAILED',
        errorCategory: isUnknownRef ? 'VALIDATION' : 'EXECUTION',
        message: isUnknownRef
          ? `Checkpoint "${checkpoint}" not found. It may have been deleted or the name is incorrect.`
          : `git checkout failed: ${stderr}`,
        retryable: false,
        suggestedAction: isUnknownRef
          ? 'Run "git tag -l" to list available checkpoints, then retry with a valid tag name.'
          : 'Inspect the git error above. Check for a locked .git/index file.',
        context: { checkpoint, stderr },
      });
    }

    // Reinstall dependencies if requested
    if (reinstallDependencies) {
      console.log('Reinstalling dependencies...');
      const installResult = await executeCommand('npm install', {
        cwd: projectPath,
        timeout: 180000, // 3 minutes
      });

      if (!installResult.success) {
        // Rollback succeeded but npm install failed — this IS an error, not a warning.
        // The working tree is restored but unusable until deps are installed.
        return mcpError({
          errorCode: 'NPM_INSTALL_FAILED',
          errorCategory: 'TRANSIENT',
          message: `Rolled back to ${checkpoint} but npm install failed. The project may not run until dependencies are installed.`,
          retryable: true,
          retryAfterMs: 5000,
          suggestedAction: 'Run npm install manually in the project directory, or retry this tool with reinstallDependencies: true.',
          context: { checkpoint, stderr: installResult.stderr?.substring(0, 300) },
        });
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
  } catch (error: unknown) {
    return mcpError(classifyError(error, 'rollback_upgrade', { projectPath, checkpoint }));
  }
}
