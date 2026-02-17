/**
 * File system utilities
 */
import { readFile, writeFile, access, mkdir } from 'fs/promises';
import { dirname, join } from 'path';

/**
 * Read JSON file safely
 */
export async function readJsonFile<T = any>(filePath: string): Promise<T | null> {
  try {
    const content = await readFile(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    return null;
  }
}

/**
 * Write JSON file with formatting
 */
export async function writeJsonFile(filePath: string, data: any): Promise<void> {
  const content = JSON.stringify(data, null, 2);
  await writeFile(filePath, content, 'utf-8');
}

/**
 * Check if file exists
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Create backup of a file
 */
export async function createBackup(filePath: string): Promise<string> {
  const timestamp = Date.now();
  const backupPath = `${filePath}.backup-${timestamp}`;

  try {
    const content = await readFile(filePath, 'utf-8');
    await writeFile(backupPath, content, 'utf-8');
    return backupPath;
  } catch (error) {
    throw new Error(`Failed to create backup: ${error}`);
  }
}

/**
 * Ensure directory exists
 */
export async function ensureDir(dirPath: string): Promise<void> {
  try {
    await mkdir(dirPath, { recursive: true });
  } catch (error) {
    // Directory might already exist
  }
}

/**
 * Read package.json from project
 */
export async function readPackageJson(projectPath: string): Promise<any> {
  const packageJsonPath = join(projectPath, 'package.json');
  return await readJsonFile(packageJsonPath);
}

/**
 * Write package.json to project
 */
export async function writePackageJson(projectPath: string, data: any): Promise<void> {
  const packageJsonPath = join(projectPath, 'package.json');
  await writeJsonFile(packageJsonPath, data);
}
