// Runs inside a run folder, started by bin/demo.mjs. Environment: DEMO_RUN_DIR,
// DEMO_RUN_ID, DEMO_ENGINE_HOME, DEMO_SKILL_DIR; TEMP points inside the run folder.
import { runCheck } from "./check";
import { runRecordWeb } from "./record-web";
import { runRender } from "./render";
import { runReview } from "./review";
import { runSetup } from "./setup";
import { runStudio } from "./studio";
import { runVoiceover } from "./voiceover";

const commands: Record<string, (args: string[]) => Promise<number>> = {
  setup: runSetup,
  check: runCheck,
  studio: runStudio,
  render: runRender,
  review: runReview,
  voiceover: runVoiceover,
  "record-web": runRecordWeb,
};

const [command = "", ...args] = process.argv.slice(2);
const handler = commands[command];
if (!handler) {
  console.error(`unknown command: ${command}`);
  process.exit(2);
}
handler(args).then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  },
);
