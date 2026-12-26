import type { ParsedArgs, RuntimeOptions } from "./types";

const GLOBAL_FLAGS = new Set([
  "format",
  "verbose",
  "help",
  "date-range",
]);

export function parseArgs(argv: string[]): ParsedArgs {
  const positionals: string[] = [];
  const options: Record<string, string | boolean | string[]> = {};

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token) continue;

    if (!token.startsWith("--")) {
      positionals.push(token);
      continue;
    }

    const raw = token.slice(2);
    const [name, inlineValue] = raw.split("=", 2);
    if (!name) continue;

    if (inlineValue !== undefined) {
      setOption(options, name, inlineValue);
      continue;
    }

    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      setOption(options, name, true);
      continue;
    }

    setOption(options, name, next);
    i += 1;
  }

  return { positionals, options };
}

function setOption(
  options: Record<string, string | boolean | string[]>,
  name: string,
  value: string | boolean
): void {
  const existing = options[name];
  if (existing === undefined) {
    options[name] = value;
    return;
  }
  if (Array.isArray(existing)) {
    existing.push(String(value));
    return;
  }
  options[name] = [String(existing), String(value)];
}

export function extractRuntimeOptions(parsed: ParsedArgs): RuntimeOptions {
  const format = (optionAsString(parsed.options, "format") ?? "json").toLowerCase();
  const runtime: RuntimeOptions = {
    format: format === "table" || format === "raw" ? format : "json",
    verbose: optionAsBool(parsed.options, "verbose"),
    help: optionAsBool(parsed.options, "help"),
    dateRange: optionAsString(parsed.options, "date-range"),
  };

  for (const key of GLOBAL_FLAGS) {
    delete parsed.options[key];
  }

  return runtime;
}

export function optionAsString(
  options: Record<string, string | boolean | string[]>,
  name: string
): string | undefined {
  const value = options[name];
  if (Array.isArray(value)) return value.at(-1);
  if (typeof value === "string") return value;
  return undefined;
}

export function optionAsBool(
  options: Record<string, string | boolean | string[]>,
  name: string
): boolean {
  const value = options[name];
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return ["1", "true", "yes", "on"].includes(value.toLowerCase());
  return false;
}
