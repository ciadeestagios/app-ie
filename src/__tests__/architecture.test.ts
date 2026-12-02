/** @jest-environment node */
import fs from "node:fs";
import path from "node:path";

import { findLayerViolations, type SourceFile } from "@/architecture/layers";

const ROOT = path.resolve(__dirname, "../..");

function listSourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listSourceFiles(full);
    return /\.[tj]sx?$/.test(entry.name) ? [full] : [];
  });
}

describe("arquitetura (Atomic Design)", () => {
  it("nenhuma camada importa de camada igual ou superior", () => {
    const files: SourceFile[] = listSourceFiles(
      path.join(ROOT, "src/components")
    ).map((full) => ({
      path: path.relative(ROOT, full).split(path.sep).join("/"),
      content: fs.readFileSync(full, "utf8"),
    }));

    expect(files.length).toBeGreaterThan(0);
    expect(findLayerViolations(files)).toEqual([]);
  });
});
