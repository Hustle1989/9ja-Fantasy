// Runs one gameweek tick against the database in .env.local, without a web server.
// Use it in development instead of a scheduler:   npm run tick
import { runTick } from "../lib/jobs/tick";

runTick({ onError: (step, err) => console.error(`[${step}]`, err) })
  .then((summary) => {
    console.log(JSON.stringify(summary, null, 2));
    if (!summary.ran) console.log("Another tick is running (or crashed less than 10 minutes ago). Try again shortly.");
    process.exit(summary.errors.length ? 1 : 0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
