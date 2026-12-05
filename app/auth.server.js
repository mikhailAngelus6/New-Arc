import { createCookie, redirect } from "@remix-run/node";
import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { getDb, ensureSchema } from "./db.server";

const scrypt = promisify(scryptCallback);
const sessionIdleTimeoutDays = 3;

const sessionCookie = createCookie("angelus_session", {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  secure: process.env.NODE_ENV === "production",
  secrets: [process.env.SESSION_SECRET || "change-this-session-secret"],
  maxAge: 60 * 60 * 24 * 365,
});

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

async function verifyPassword(password, encoded) {
  const [algorithm, salt, keyHex] = String(encoded).split("$");
  if (algorithm !== "scrypt" || !salt || !keyHex) return false;
  const derived = await scrypt(password, salt, 64);
  const key = Buffer.from(keyHex, "hex");
  return key.length === derived.length && timingSafeEqual(key, derived);
}

export async function getUserId(request) {
  const db = getDb();
  if (!db) return null;
  await ensureSchema();
  const sessionId = await sessionCookie.parse(request.headers.get("Cookie"));
  if (!sessionId) return null;
  const result = await db.query(
    `update lagoon_sessions
     set expires_at = now() + ($2::int * interval '1 day')
     where id = $1 and expires_at > now()
     returning user_id`,
    [sessionId, sessionIdleTimeoutDays],
  );
  return result.rows[0]?.user_id ?? null;
}

export async function requireUserId(request) {
  const userId = await getUserId(request);
  if (!userId) throw redirect("/login");
  return userId;
}

export async function createUser({ name, email, password }) {
  const db = getDb();
  if (!db) throw new Error("Database is not configured.");
  await ensureSchema();
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const result = await db.query(
    `insert into lagoon_users(name,email,password_hash)
     values($1,$2,$3)
     returning id,name,email`,
    [name.trim(), normalizedEmail, passwordHash],
  );
  return result.rows[0];
}

export async function validateUser(email, password) {
  const db = getDb();
  if (!db) return null;
  await ensureSchema();
  const result = await db.query(
    `select id,name,email,password_hash
     from lagoon_users where email = $1`,
    [email.trim().toLowerCase()],
  );
  const user = result.rows[0];
  if (!user || !(await verifyPassword(password, user.password_hash))) return null;
  return { id: user.id, name: user.name, email: user.email };
}

export async function createUserSession(request, userId) {
  const db = getDb();
  await ensureSchema();
  const sessionId = randomUUID();
  await db.query(
    `insert into lagoon_sessions(id,user_id,expires_at)
     values($1,$2,now() + ($3::int * interval '1 day'))`,
    [sessionId, userId, sessionIdleTimeoutDays],
  );
  const headers = new Headers();
  headers.set("Set-Cookie", await sessionCookie.serialize(sessionId));
  return headers;
}

export async function logout(request) {
  const sessionId = await sessionCookie.parse(request.headers.get("Cookie"));
  if (sessionId) {
    const db = getDb();
    if (db) await db.query("delete from lagoon_sessions where id = $1", [sessionId]);
  }
  const headers = new Headers();
  headers.set("Set-Cookie", await sessionCookie.serialize("", { maxAge: 0 }));
  return redirect("/login", { headers });
}
