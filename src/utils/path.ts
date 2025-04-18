import { join } from 'path';

export const projectPath = (...paths: string[]) => join("./", ...paths);
