/**
 * Tool: test_angular_build
 * Test if Angular build works after upgrade
 */
import { executeCommand } from '../utils/exec.js';
import { classifyError, mcpError } from '../utils/mcp-error.js';

export const testAngularBuildTool = {
  name: 'test_angular_build',
  description: 'Run Angular build and report results including bundle sizes and errors',
  inputSchema: {
    type: 'object',
    properties: {
      projectPath: {
        type: 'string',
        description: 'Path to Angular project',
      },
      configuration: {
        type: 'string',
        enum: ['development', 'production'],
        default: 'development',
        description: 'Build configuration',
      },
      timeout: {
        type: 'integer',
        default: 120000,
        description: 'Build timeout in milliseconds',
      },
    },
  },
};

export async function testAngularBuild(args: any) {
  const {
    projectPath = process.cwd(),
    configuration = 'development',
    timeout = 120000,
  } = args;

  try {
    const startTime = Date.now();

    // Run build
    const command = configuration === 'production'
      ? 'npm run build -- --configuration production'
      : 'npm run build';

    const result = await executeCommand(command, {
      cwd: projectPath,
      timeout,
    });

    const buildTime = Date.now() - startTime;

    if (!result.success) {
      const errorLines = result.stderr.split('\n').filter(line =>
        line.includes('Error:') || line.includes('ERROR')
      );
      const lowerOutput = (result.stderr + result.stdout).toLowerCase();

      // Build timed out — transient, increase timeout and retry
      if (lowerOutput.includes('timed out') || lowerOutput.includes('timeout')) {
        return mcpError({
          errorCode: 'BUILD_TIMEOUT',
          errorCategory: 'TRANSIENT',
          message: `Build timed out after ${timeout}ms.`,
          retryable: true,
          retryAfterMs: 0,
          suggestedAction: `Retry with a higher timeout value (current: ${timeout}ms). Try ${timeout * 2}ms.`,
          context: { configuration, buildTime },
        });
      }

      // TypeScript / compilation errors — agent must fix code, not retry
      return mcpError({
        errorCode: 'BUILD_FAILED',
        errorCategory: 'EXECUTION',
        message: `Angular build failed with ${errorLines.length} error(s) after ${buildTime}ms.`,
        retryable: false,
        suggestedAction: 'Fix the TypeScript/compilation errors listed in the context before retrying the build.',
        context: {
          configuration,
          buildTime,
          errorCount: errorLines.length,
          errors: errorLines.slice(0, 10),
          fullOutput: result.stderr.substring(0, 1000),
        },
      });
    }

    // Parse bundle sizes from output
    const bundles: Record<string, string> = {};
    const bundlePattern = /(\w+)\.[\w\d]+\.js\s+\|\s+[\w-]+\s+\|\s+([\d.]+\s+\w+)/g;
    let match;

    while ((match = bundlePattern.exec(result.stdout)) !== null) {
      bundles[match[1]] = match[2].trim();
    }

    // Parse warnings
    const warnings: any[] = [];
    if (result.stdout.includes('exceeded maximum budget')) {
      const warningLines = result.stdout.split('\n').filter(line =>
        line.includes('exceeded maximum budget')
      );
      warnings.push(...warningLines.map(line => ({
        type: 'budget',
        message: line.trim(),
        severity: 'warning',
      })));
    }

    // Extract total bundle size
    const totalMatch = result.stdout.match(/Initial total\s+\|\s+([\d.]+\s+\w+)/);
    const totalSize = totalMatch ? totalMatch[1] : 'unknown';

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          buildTime,
          bundles,
          totalSize,
          warnings,
          errors: [],
          configuration,
        }, null, 2),
      }],
    };
  } catch (error: unknown) {
    return mcpError(classifyError(error, 'test_angular_build', { projectPath, configuration }));
  }
}
