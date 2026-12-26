import type { OutputFormat } from "./types";

export function printOutput(data: unknown, format: OutputFormat): void {
  if (format === "raw") {
    if (typeof data === "string") {
      process.stdout.write(data.endsWith("\n") ? data : `${data}\n`);
      return;
    }
    process.stdout.write(`${JSON.stringify(data)}\n`);
    return;
  }

  if (format === "table") {
    if (Array.isArray(data)) {
      console.table(data);
      return;
    }
    if (data && typeof data === "object") {
      const record = data as Record<string, unknown>;
      if (Array.isArray(record.items)) {
        console.table(record.items);
        return;
      }
      console.table([record]);
      return;
    }
    console.log(data);
    return;
  }

  process.stdout.write(`${JSON.stringify(data, null, 2)}\n`);
}

export function printError(message: string, details?: unknown): void {
  process.stderr.write(`Error: ${message}\n`);
  if (details) {
    process.stderr.write(`${JSON.stringify(details, null, 2)}\n`);
  }
}
