/**
 * Tool exports and registry
 */
export * from './check-angular-version.js';
export * from './analyze-upgrade-compatibility.js';
export * from './run-angular-update.js';
export * from './fix-material-theming.js';
export * from './test-angular-build.js';
export * from './create-upgrade-checkpoint.js';
export * from './rollback-upgrade.js';

// Tool registry - maps tool names to their definitions and handlers
import {
  checkAngularVersionTool,
  checkAngularVersion,
} from './check-angular-version.js';
import {
  analyzeUpgradeCompatibilityTool,
  analyzeUpgradeCompatibility,
} from './analyze-upgrade-compatibility.js';
import {
  runAngularUpdateTool,
  runAngularUpdate,
} from './run-angular-update.js';
import {
  fixMaterialThemingTool,
  fixMaterialTheming,
} from './fix-material-theming.js';
import {
  testAngularBuildTool,
  testAngularBuild,
} from './test-angular-build.js';
import {
  createUpgradeCheckpointTool,
  createUpgradeCheckpoint,
} from './create-upgrade-checkpoint.js';
import {
  rollbackUpgradeTool,
  rollbackUpgrade,
} from './rollback-upgrade.js';

export const toolDefinitions = [
  checkAngularVersionTool,
  analyzeUpgradeCompatibilityTool,
  runAngularUpdateTool,
  fixMaterialThemingTool,
  testAngularBuildTool,
  createUpgradeCheckpointTool,
  rollbackUpgradeTool,
];

export const toolHandlers: Record<string, (args: any) => Promise<any>> = {
  check_angular_version: checkAngularVersion,
  analyze_upgrade_compatibility: analyzeUpgradeCompatibility,
  run_angular_update: runAngularUpdate,
  fix_material_theming: fixMaterialTheming,
  test_angular_build: testAngularBuild,
  create_upgrade_checkpoint: createUpgradeCheckpoint,
  rollback_upgrade: rollbackUpgrade,
};
