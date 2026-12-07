import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "com.launchdeck.mobile",
  appName: "LaunchDeck",
  webDir: "public",
  server: { url: "https://launchdeck-toi-toi.vercel.app", cleartext: false, androidScheme: "https" },
  android: { allowMixedContent: false }
};
export default config;