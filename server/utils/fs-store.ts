import fs from "node:fs";
import path from "node:path";

export type FsStore = {
  ensureDir(dirPath: string): string;
  writeText(filePath: string, contents: string): string;
  writeJson(filePath: string, value: unknown): string;
};

export function createFsStore(rootDir = process.cwd()): FsStore {
  const resolvedRoot = path.resolve(rootDir);

  const resolvePath = (targetPath: string) => {
    const resolvedPath = path.resolve(resolvedRoot, targetPath);
    const relativePath = path.relative(resolvedRoot, resolvedPath);

    if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
      throw new Error(`Path escapes root: ${targetPath}`);
    }

    return resolvedPath;
  };

  const ensureDir = (dirPath: string) => {
    const resolvedPath = resolvePath(dirPath);
    fs.mkdirSync(resolvedPath, { recursive: true });
    return resolvedPath;
  };

  const writeText = (filePath: string, contents: string) => {
    const resolvedPath = resolvePath(filePath);
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
    fs.writeFileSync(resolvedPath, contents, "utf8");
    return resolvedPath;
  };

  const writeJson = (filePath: string, value: unknown) => {
    return writeText(filePath, `${JSON.stringify(value, null, 2)}\n`);
  };

  return {
    ensureDir,
    writeText,
    writeJson,
  };
}
