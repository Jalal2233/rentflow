// Sab se pehle .env file ki settings load karo
// Ye line pehle is liye hai ke app banne se pehle values mil jayen
import "dotenv/config";

// .js is liye likha hai ke build ke baad file app.js banegi
// NodeNext me import ke akhir me extension likhna lazmi hai
// Ghabrana nahi, hamari asal file app.ts hi hai
import app from "./app.js";

// .env se PORT ki value lo. Agar na mile to 5000 use karo
// Number() is liye hai ke .env ki value hamesha text hoti hai
const port = Number(process.env.PORT ?? 5000);

// Server ko is port par sunna shuru karo
// Jab server chal jaye to terminal me message dikhao
app.listen(port, () => {
  console.log(`RentFlow API running on http://localhost:${port}`);
});