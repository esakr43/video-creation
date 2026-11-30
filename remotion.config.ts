/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Cloud sessions can't download Remotion's browser, so reuse a preinstalled
// headless Chromium when one exists. Locally this is skipped and Remotion
// downloads its own browser as usual. Override with REMOTION_BROWSER_EXECUTABLE.
import { existsSync } from "node:fs";

const browserExecutable =
  process.env.REMOTION_BROWSER_EXECUTABLE ??
  "/opt/pw-browsers/chromium_headless_shell";
if (existsSync(browserExecutable)) {
  Config.setBrowserExecutable(browserExecutable);
}
