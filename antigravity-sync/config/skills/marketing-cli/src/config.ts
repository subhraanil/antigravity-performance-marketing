import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import type { MarketingConfig } from "./types";

const DEFAULT_PATH = join(homedir(), ".marketing-cli", "config.json");

export function getConfigPath(): string {
  return process.env.MARKETING_CLI_CONFIG_PATH?.trim() || DEFAULT_PATH;
}

export async function loadConfig(): Promise<MarketingConfig | null> {
  const path = getConfigPath();
  try {
    const raw = await readFile(path, "utf8");
    const parsed = JSON.parse(raw) as MarketingConfig;
    if (!parsed.clientId) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function atomicWrite(config: MarketingConfig): Promise<void> {
  const path = getConfigPath();
  await mkdir(dirname(path), { recursive: true });
  const tmpPath = `${path}.tmp.${randomBytes(4).toString("hex")}`;
  await writeFile(tmpPath, JSON.stringify(config, null, 2));
  await rename(tmpPath, path);
}

export async function saveConfig(config: MarketingConfig): Promise<void> {
  await atomicWrite(config);
}

export async function clearConfig(): Promise<void> {
  const path = getConfigPath();
  await rm(path, { force: true });
}
