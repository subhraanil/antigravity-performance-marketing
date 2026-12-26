import { optionAsString } from "../args";
import type { CliContext, ParsedArgs } from "../types";

const OPENROUTER_API = "https://openrouter.ai/api/v1";

export async function runImage(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0];
  if (!action) throw new Error("Usage: marketing-cli image <generate> --prompt <text> [--output file.png]");

  switch (action) {
    case "generate":
      return imageGenerate(parsed, ctx);
    default:
      throw new Error(`Unknown image action '${action}'`);
  }
}

async function imageGenerate(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const apiKey = config.defaults?.openrouterApiKey || process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OpenRouter API key required. Set via: marketing-cli auth set-defaults --openrouter-api-key <key>\nOr export OPENROUTER_API_KEY=<key>"
    );
  }

  const prompt = parsed.positionals[1] || optionAsString(parsed.options, "prompt");
  if (!prompt) throw new Error("Usage: marketing-cli image generate <prompt> [--output file.png] [--model M]");

  const model = optionAsString(parsed.options, "model") || "google/gemini-2.0-flash-exp:free";
  const output = optionAsString(parsed.options, "output");

  if (ctx.runtime.verbose) {
    process.stderr.write(`[image] Model: ${model}\n`);
    process.stderr.write(`[image] Prompt: ${prompt}\n`);
  }

  const response = await fetch(`${OPENROUTER_API}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://github.com/usood/marketing-cli",
      "X-Title": "marketing-cli",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} ${error}`);
  }

  const result = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string | Array<{ type: string; image_url?: { url: string }; text?: string }>;
      };
    }>;
  };

  const message = result.choices?.[0]?.message;
  if (!message) throw new Error("No response from model");

  // Handle multimodal response (image + text)
  if (Array.isArray(message.content)) {
    const parts = message.content;
    const imagePart = parts.find((p) => p.type === "image_url" || p.image_url);
    const textPart = parts.find((p) => p.type === "text");

    if (imagePart?.image_url?.url && output) {
      // Save base64 image to file
      const base64Data = imagePart.image_url.url.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");
      const { writeFile } = await import("node:fs/promises");
      await writeFile(output, buffer);
      return {
        saved: output,
        size: buffer.length,
        text: textPart?.text || null,
      };
    }

    return {
      content: parts,
      hint: output ? "Image data not found in response" : "Use --output file.png to save generated images",
    };
  }

  // Text-only response (may contain base64 inline)
  if (typeof message.content === "string") {
    // Check for inline base64 image
    const base64Match = message.content.match(/data:image\/(\w+);base64,([A-Za-z0-9+/=]+)/);
    if (base64Match && output) {
      const buffer = Buffer.from(base64Match[2], "base64");
      const { writeFile } = await import("node:fs/promises");
      await writeFile(output, buffer);
      return {
        saved: output,
        size: buffer.length,
        format: base64Match[1],
      };
    }

    return { response: message.content.slice(0, 500) };
  }

  return result;
}
