import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { CapacitorConfig } from "@capacitor/cli";

function loadServerUrl(): string | undefined {
  const fromEnv = process.env.CAPACITOR_SERVER_URL?.trim();
  if (fromEnv) return fromEnv;

  try {
    const file = join(__dirname, ".env.capacitor");
    const text = readFileSync(file, "utf8");
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const m = trimmed.match(/^CAPACITOR_SERVER_URL=(.+)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    /* optional file */
  }
  return undefined;
}

const serverUrl = loadServerUrl();
const cleartext = Boolean(serverUrl?.startsWith("http://"));

const config: CapacitorConfig = {
  appId: "app.pageturner.discover",
  appName: "PageTurner",
  webDir: "public/capacitor",
  android: {
    allowMixedContent: cleartext,
  },
  server: serverUrl
    ? {
        url: serverUrl,
        cleartext,
        androidScheme: cleartext ? "http" : "https",
      }
    : undefined,
};

export default config;