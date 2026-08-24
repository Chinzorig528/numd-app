import { app } from "./src/app.js";
import { runMigrations } from "./src/migrate.js";
import "dotenv/config";

const port = Number(process.env.PORT) || 3000;

runMigrations()
  .then(() => {
    app.listen(port, () => {
      console.log(`API service listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Startup failed:", err);
    process.exit(1);
  });
