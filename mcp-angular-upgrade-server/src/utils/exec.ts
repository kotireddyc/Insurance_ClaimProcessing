/**
 * Utility functions for executing shell commands
 */
import { exec, spawn } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export interface ExecResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  success: boolean;
}

/**
 * Execute a shell command with timeout
 */
export async function executeCommand(
  command: string,
  options: {
    cwd?: string;
    timeout?: number;
    env?: NodeJS.ProcessEnv;
  } = {}
): Promise<ExecResult> {
  const { cwd = process.cwd(), timeout = 120000, env = process.env } = options;

  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd,
      timeout,
      env,
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });

    return {
      stdout,
      stderr,
      exitCode: 0,
      success: true,
    };
  } catch (error: any) {
    return {
      stdout: error.stdout || '',
      stderr: error.stderr || error.message,
      exitCode: error.code || 1,
      success: false,
    };
  }
}

/**
 * Execute a command and stream output
 */
export async function executeCommandStreaming(
  command: string,
  args: string[],
  options: {
    cwd?: string;
    onStdout?: (data: string) => void;
    onStderr?: (data: string) => void;
  } = {}
): Promise<ExecResult> {
  const { cwd = process.cwd(), onStdout, onStderr } = options;

  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';

    const child = spawn(command, args, {
      cwd,
      shell: true,
      env: process.env,
    });

    child.stdout?.on('data', (data: Buffer) => {
      const text = data.toString();
      stdout += text;
      if (onStdout) onStdout(text);
    });

    child.stderr?.on('data', (data: Buffer) => {
      const text = data.toString();
      stderr += text;
      if (onStderr) onStderr(text);
    });

    child.on('close', (code) => {
      resolve({
        stdout,
        stderr,
        exitCode: code || 0,
        success: code === 0,
      });
    });
  });
}
