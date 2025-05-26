import * as path from 'path';

/**
 * Utility function to get absolute project paths
 * @param relativePaths - Path segments relative to project root
 * @returns Absolute path
 */
export function projectPath(...relativePaths: string[]): string {
    // Get the project root directory
    // In production, this would be the dist folder's parent
    // In development, this would be the src folder's parent
    const projectRoot = process.cwd();

    return path.join(projectRoot, ...relativePaths);
}

/**
 * Alternative implementation if you need to be more specific about the root
 */
export function getProjectRoot(): string {
    return process.cwd();
}

/**
 * Get path relative to src directory
 */
export function srcPath(...relativePaths: string[]): string {
    return path.join(process.cwd(), 'src', ...relativePaths);
}

/**
 * Get path relative to dist directory (for production builds)
 */
export function distPath(...relativePaths: string[]): string {
    return path.join(process.cwd(), 'dist', ...relativePaths);
}