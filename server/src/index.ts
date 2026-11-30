import "dotenv/config";
import { app } from "./app.js";

const PORT = Number(process.env.PORT ?? 4000);

// Express 5 passes listen errors (e.g. port already in use) to this callback.
app.listen(PORT, (err?: Error) => {
  if (err) {
    console.error(`Cannot start server on port ${PORT}:`, err.message);
    process.exit(1);
  }
  console.log(`API running on http://localhost:${PORT}`);
});
