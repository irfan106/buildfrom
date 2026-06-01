import "dotenv/config";

const port = Number(process.env.PORT ?? 4000);

export const env = {
  port,
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:5173",
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  resendApiKey: process.env.RESEND_API_KEY,
};
