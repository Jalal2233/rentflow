// RentFlow backend server
// Kaam: Database connect karke Express server start karna

// .env file ki settings sab se pehle load karo
import "dotenv/config";

// Express app import karo, routes isi me hain
import app from "./app.js";

// Database connect karne wala function import karo
import { connectDatabase } from "./config/database.js";

// Port .env se lo, na mile to 5000 use karo
const port = Number(process.env.PORT ?? 5000);

// Server start karne wala main function
async function startServer(): Promise<void> {
  // Pehle database connect karo, phir hi server chalao
  await connectDatabase();

  // Database theek hai, ab server start karo
  app.listen(port, () => {
    console.log(`RentFlow API running on http://localhost:${port}`);
  });
}

// Function chalao, error aaye to wajah print karke band ho jao
startServer().catch((error: unknown) => {
  console.error("Server start nahi ho saka:", error);
  process.exit(1);
});