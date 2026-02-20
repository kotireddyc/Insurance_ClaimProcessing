/**
 * Tool: fix_material_theming
 * Automatically fix Angular Material theming for v18+
 */
import { readFile, writeFile } from 'fs/promises';
import { join } from 'path';
import { createBackup } from '../utils/file-utils.js';
import { classifyError, mcpError } from '../utils/mcp-error.js';

export const fixMaterialThemingTool = {
  name: 'fix_material_theming',
  description: 'Automatically update Angular Material theming to M3 (Material Design 3) syntax for Angular 18+',
  inputSchema: {
    type: 'object',
    properties: {
      stylesPath: {
        type: 'string',
        default: 'src/styles.scss',
        description: 'Path to main styles file',
      },
      projectPath: {
        type: 'string',
        description: 'Path to Angular project',
      },
      theme: {
        type: 'string',
        enum: ['light', 'dark', 'custom'],
        default: 'light',
        description: 'Theme type',
      },
      preserveCustomColors: {
        type: 'boolean',
        default: true,
        description: 'Keep custom color palettes',
      },
    },
  },
};

export async function fixMaterialTheming(args: any) {
  const {
    stylesPath = 'src/styles.scss',
    projectPath = process.cwd(),
    theme = 'light',
    preserveCustomColors = true,
  } = args;

  try {
    const fullPath = join(projectPath, stylesPath);

    // Read current styles
    let content = await readFile(fullPath, 'utf-8');

    // Check if already using M3 theming
    const hasOldTheming = content.includes('mat.define-palette') ||
                           content.includes('mat.define-light-theme') ||
                           content.includes('mat.define-dark-theme');

    if (!hasOldTheming) {
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            success: true,
            message: 'Already using M3 theming syntax',
            file: stylesPath,
            changes: [],
          }, null, 2),
        }],
      };
    }

    // Create backup
    const backup = await createBackup(fullPath);

    // Extract custom colors if preserving
    let primaryColor = 'mat.$blue-palette';
    let tertiaryColor = 'mat.$cyan-palette';

    if (preserveCustomColors) {
      // Try to extract primary color
      const primaryMatch = content.match(/mat\.define-palette\(mat\.\$([a-z]+)-palette/i);
      if (primaryMatch) {
        primaryColor = `mat.$${primaryMatch[1]}-palette`;
      }

      // Try to extract accent/tertiary color
      const accentMatch = content.match(/\$accent:\s*mat\.define-palette\(mat\.\$([a-z]+)-palette/i);
      if (accentMatch) {
        tertiaryColor = `mat.$${accentMatch[1]}-palette`;
      }
    }

    // Build new M3 theming
    const newTheming = `@use '@angular/material' as mat;

@include mat.core();

// Define custom enterprise theme using M3 (Material Design 3)
$theme: mat.define-theme((
  color: (
    theme-type: ${theme},
    primary: ${primaryColor},
    tertiary: ${tertiaryColor},
  )
));

html {
  @include mat.all-component-themes($theme);
}`;

    // Replace old theming section (everything from @use to @include all-component-themes)
    const themingRegex = /@use\s+['"]@angular\/material['"].*?@include\s+mat\.all-component-themes\([^)]+\);/s;

    if (themingRegex.test(content)) {
      content = content.replace(themingRegex, newTheming);
    } else {
      // If pattern doesn't match, try to add at the beginning
      content = newTheming + '\n\n' + content;
    }

    // Write updated file
    await writeFile(fullPath, content, 'utf-8');

    const changes = [
      'Converted mat.define-palette to mat.define-theme',
      'Updated theme structure to M3 format',
      `Preserved custom ${primaryColor} primary color`,
      'Wrapped theme mixin in html selector (required for Angular 18+)',
    ];

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          file: stylesPath,
          changes,
          backup,
          primaryColor,
          tertiaryColor,
        }, null, 2),
      }],
    };
  } catch (error: unknown) {
    return mcpError(classifyError(error, 'fix_material_theming', {
      projectPath,
      stylesPath,
      fullPath: join(projectPath, stylesPath),
    }));
  }
}
