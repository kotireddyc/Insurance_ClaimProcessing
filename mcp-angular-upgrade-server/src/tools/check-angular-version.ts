/**
 * Tool: check_angular_version
 * Get current Angular version and all related package versions
 */
import { getAllAngularPackages, getNodeNpmVersions, getCliVersion } from '../utils/angular-utils.js';
import { classifyError, mcpError } from '../utils/mcp-error.js';

export const checkAngularVersionTool = {
  name: 'check_angular_version',
  description: 'Check current Angular version and all @angular/* package versions in the project',
  inputSchema: {
    type: 'object',
    properties: {
      projectPath: {
        type: 'string',
        description: 'Path to Angular project (defaults to current directory)',
      },
      includeDevDependencies: {
        type: 'boolean',
        default: true,
        description: 'Include dev dependencies in analysis',
      },
    },
  },
};

export async function checkAngularVersion(args: any) {
  const { projectPath = process.cwd() } = args;

  try {
    // Get all Angular packages
    const packages = await getAllAngularPackages(projectPath);

    // Get Node and npm versions
    const { node, npm } = await getNodeNpmVersions();

    // Get CLI version
    const cliVersion = await getCliVersion();

    const currentVersion = packages['@angular/core'] || 'unknown';

    const result = {
      currentVersion,
      packages,
      node,
      npm,
      cliVersion,
    };

    return {
      content: [{
        type: 'text',
        text: JSON.stringify(result, null, 2),
      }],
    };
  } catch (error: unknown) {
    return mcpError(classifyError(error, 'check_angular_version', { projectPath }));
  }
}
