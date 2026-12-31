require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
mongoose.set("autoCreate", false);
mongoose.set("autoIndex", false);
const { reconcile } = require("./bookingLifecycle");
async function main() {
  const dryRun = !process.argv.includes("--apply");
  await mongoose.connect(process.env.MONGO_URI);
  console.log({ dryRun, ...await reconcile({ dryRun, audit: true }) });
}
main().catch(e => {
  console.error(e.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
