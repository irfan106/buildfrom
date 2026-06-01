import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { createHandler } from "graphql-http/lib/use/express";
import { env } from "./config/env.js";
import { root, schema } from "./graphql/schema.js";
import { getAuthContext } from "./middleware/auth.js";
import { firebase } from "./lib/firebase.js";
import { startDigestCron } from "./lib/cron.js";

dotenv.config();

export async function startServer() {
  const app = express();

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || origin.startsWith("http://localhost:")) return cb(null, true);
        if (origin === env.clientUrl) return cb(null, true);
        cb(new Error("CORS not allowed"));
      },
    })
  );

  app.get("/health", (_request, response) => {
    response.json({
      status: "ok"
    });
  });

  app.use(
    "/graphql",
    createHandler({
      schema,
      rootValue: root,
      context: async (req) => ({ auth: await getAuthContext(req.raw) })
    })
  );

  app.listen(env.port, () => {
    console.log(`Backend listening on http://localhost:${env.port}`);
    console.log(`GraphQL endpoint ready at http://localhost:${env.port}/graphql`);
    if (firebase.db) startDigestCron(firebase.db);
  });
}

