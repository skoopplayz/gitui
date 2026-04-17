import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export async function persistRepositorySnapshot(repositoryId: string, branchName: string, snapshot: string) {
  const root = process.env.FILE_STORAGE_ROOT ?? "./uploads";
  const targetDir = path.join(root, repositoryId);
  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, `${branchName}.json`), snapshot, "utf8");
}
