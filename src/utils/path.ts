import { join } from 'path';

export const projectPath = (...paths: string[]) => join(process.cwd(), ...paths);
