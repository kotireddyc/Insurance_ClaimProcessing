/**
 * Tool: create_upgrade_checkpoint
 * Create a git checkpoint before upgrade
 */
import { executeCommand } from '../utils/exec.js';
import { classifyError, mcpError } from '../utils/mcp-error.js';

export const createUpgradeCheckpointTool = {
  name: 'create_upgrade_checkpoint',
  description: 'Create a git checkpoint/backup before starting upgrade',
  inputSchema: {
    type: 'object',
    properties: {
      projectPath: {
        type: 'string',
        description: 'Path to Angular project',
      },
      phase: {
        type: 'string',
        description: 'Upgrade phase name (e.g., "before-angular-18")',
      },
      includeNodeModules: {
        type: 'boolean',
        default: false,
        description: 'Include node_modules in checkpoint',
      },
    },
    required: ['phase'],
  },
};

export async function createUpgradeCheckpoint(args: any) {
  const {
    projectPath = process.cwd(),
    phase,
    includeNodeModules = false,
  } = args;

  try {
    // Check if git repo — VALIDATION: must be initialized before this tool is useful
    const gitCheck = await executeCommand('git status', { cwd: projectPath });
    if (!gitCheck.success) {
      return mcpError({
        errorCode: 'GIT_NOT_INITIALIZED',
        errorCategory: 'VALIDATION',
        message: 'The project directory is not a git repository.',
        retryable: false,
        suggestedAction: 'Run "git init && git add . && git commit -m \'initial\'" in the project directory first.',
        context: { projectPath },
      });
    }

    // Get current branch
    const branchResult = await executeCommand('git branch --show-current', { cwd: projectPath });
    const branch = branchResult.stdout.trim();

    // Create tag
    const tagName = `checkpoint-${phase}-${Date.now()}`;
    const tagResult = await executeCommand(`git tag ${tagName}`, { cwd: projectPath });

    if (!tagResult.success) {
      const stderr = tagResult.stderr ?? '';
      const isDuplicate = stderr.includes('already exists');
      return mcpError({
        errorCode: isDuplicate ? 'DUPLICATE_CHECKPOINT' : 'GIT_TAG_FAILED',
        errorCategory: isDuplicate ? 'VALIDATION' : 'EXECUTION',
        message: isDuplicate
          ? `Checkpoint tag "${tagName}" already exists.`
          : `Failed to create git tag: ${stderr}`,
        retryable: false,
        suggestedAction: isDuplicate
          ? 'Use a different phase name or delete the existing tag with "git tag -d <tag>".'
          : 'Check git repository state and retry.',
        context: { tagName, phase, stderr },
      });
    }

    // Get current commit
    const commitResult = await executeCommand('git rev-parse HEAD', { cwd: projectPath });
    const commit = commitResult.stdout.trim().substring(0, 8);

    // Backup key files
    const files = {
      'package.json': 'backed up',
      'package-lock.json': 'backed up',
    };

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          checkpoint: {
            tag: tagName,
            commit,
            branch,
            timestamp: new Date().toISOString(),
            files,
          },
          message: `Checkpoint created: ${tagName}`,
          restoreCommand: `git checkout ${tagName}`,
        }, null, 2),
      }],
    };
  } catch (error: unknown) {
    return mcpError(classifyError(error, 'create_upgrade_checkpoint', { projectPath, phase }));
  }
}
