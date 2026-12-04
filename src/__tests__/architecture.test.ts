/** @jest-environment node */
import fs from "node:fs";
import path from "node:path";

import { findLayerViolations, type SourceFile } from "@/architecture/layers";

const ROOT = path.resolve(__dirname, "../..");
const SOURCE_FILE_PATTERN = /\.[tj]sx?$/;

function listSourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return listSourceFiles(fullPath);
    return SOURCE_FILE_PATTERN.test(entry.name) ? [fullPath] : [];
  });
}

function readSourceFiles(dir: string): SourceFile[] {
  return listSourceFiles(path.join(ROOT, dir)).map((fullPath) => ({
    path: path.relative(ROOT, fullPath).split(path.sep).join("/"),
    content: fs.readFileSync(fullPath, "utf8"),
  }));
}

describe("arquitetura (Atomic Design)", () => {
  const files = readSourceFiles("src/components");

  it("encontra arquivos para verificar", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it("nenhuma camada importa de camada igual ou superior", () => {
    expect(findLayerViolations(files)).toEqual([]);
  });
});
