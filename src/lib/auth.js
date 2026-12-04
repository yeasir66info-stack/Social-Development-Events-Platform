import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

let _auth;

function createAuth() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set in environment variables.");
  }

  const client = new MongoClient(uri);
  const db = client.db("social_development_db");

  return betterAuth({
    database: mongodbAdapter(db, {
      client,
    }),
    emailAndPassword: {
      enabled: true,
    },
    plugins: [jwt()],
  });
}

export const auth = new Proxy(
  {},
  {
    get(_target, prop, receiver) {
      if (!_auth) {
        _auth = createAuth();
      }
      const value = Reflect.get(_auth, prop, receiver);
      return typeof value === "function" ? value.bind(_auth) : value;
    },
  }
);
