import type { TestContext } from "node:test";
import { symlink } from "node:fs/promises";

export async function createSymlinkOrSkip(
  context: TestContext,
  targetPath: string,
  linkPath: string,
  type?: "dir" | "file" | "junction",
): Promise<boolean> {
  try {
    await symlink(targetPath, linkPath, type);
    return true;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "EPERM" || code === "EACCES" || code === "UNKNOWN") {
      context.skip(`symbolic-link creation is unavailable on this runner: ${code}`);
      return false;
    }
    throw error;
  }
}
