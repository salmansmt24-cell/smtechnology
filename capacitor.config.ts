import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
 appId: "com.renesa.coaching",
 appName: "Renesa Coaching Center",
 webDir: "public",
 server: {
  url: "https://renesa-coaching-center-toi-toi.vercel.app",
  cleartext: false
 },
 android: { allowMixedContent: false }
};
export default config;
