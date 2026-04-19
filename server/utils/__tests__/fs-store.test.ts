import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { createFsStore } from "../fs-store";

describe("fs-store", () => {
  const tempRoots: string[] = [];

  afterEach(() => {
    while (tempRoots.length > 0) {
      const tempRoot = tempRoots.pop();
      if (tempRoot) {
        fs.rmSync(tempRoot, { recursive: true, force: true });
      }
    }
  });

  test("keeps writes inside the configured root", () => {
    const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), "dedbug-fs-store-"));
    tempRoots.push(rootDir);
    const fsStore = createFsStore(rootDir);

    expect(() => fsStore.ensureDir(path.join(path.parse(rootDir).root, "escape"))).toThrow();
    expect(() => fsStore.writeJson("../escape.json", { ok: true })).toThrow();

    const writtenPath = fsStore.writeJson("exports/report.json", { ok: true });

    expect(writtenPath).toBe(path.join(rootDir, "exports", "report.json"));
    expect(fs.existsSync(writtenPath)).toBe(true);
  });
});
