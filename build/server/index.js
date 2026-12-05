import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable, createCookie, redirect, json } from "@remix-run/node";
import { RemixServer, Outlet, Meta, Links, ScrollRestoration, Scripts, useActionData, Form, Link, useLoaderData, useFetcher } from "@remix-run/react";
import * as isbotModule from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import { scrypt as scrypt$1, randomUUID, timingSafeEqual, randomBytes } from "node:crypto";
import { promisify } from "node:util";
import pg from "pg";
import { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Home, CalendarDays, LogOut, UserRound, Sparkles, UsersRound, Lightbulb, Dumbbell, Brain, Clock3, Pencil, Trash2, Check, Target, Crown, ChevronDown } from "lucide-react";
const ABORT_DELAY = 5e3;
function handleRequest(request, responseStatusCode, responseHeaders, remixContext, loadContext) {
  let prohibitOutOfOrderStreaming = isBotRequest(request.headers.get("user-agent")) || remixContext.isSpaMode;
  return prohibitOutOfOrderStreaming ? handleBotRequest(
    request,
    responseStatusCode,
    responseHeaders,
    remixContext
  ) : handleBrowserRequest(
    request,
    responseStatusCode,
    responseHeaders,
    remixContext
  );
}
function isBotRequest(userAgent) {
  if (!userAgent) {
    return false;
  }
  if ("isbot" in isbotModule && typeof isbotModule.isbot === "function") {
    return isbotModule.isbot(userAgent);
  }
  if ("default" in isbotModule && typeof isbotModule.default === "function") {
    return isbotModule.default(userAgent);
  }
  return false;
}
function handleBotRequest(request, responseStatusCode, responseHeaders, remixContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = false;
    const { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(
        RemixServer,
        {
          context: remixContext,
          url: request.url,
          abortDelay: ABORT_DELAY
        }
      ),
      {
        onAllReady() {
          shellRendered = true;
          const body = new PassThrough();
          const stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html");
          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          );
          pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500;
          if (shellRendered) {
            console.error(error);
          }
        }
      }
    );
    setTimeout(abort, ABORT_DELAY);
  });
}
function handleBrowserRequest(request, responseStatusCode, responseHeaders, remixContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = false;
    const { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(
        RemixServer,
        {
          context: remixContext,
          url: request.url,
          abortDelay: ABORT_DELAY
        }
      ),
      {
        onShellReady() {
          shellRendered = true;
          const body = new PassThrough();
          const stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html");
          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          );
          pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500;
          if (shellRendered) {
            console.error(error);
          }
        }
      }
    );
    setTimeout(abort, ABORT_DELAY);
  });
}
const entryServer = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: handleRequest
}, Symbol.toStringTag, { value: "Module" }));
const styles = "/assets/styles-CivtAgae.css";
const links$2 = () => [
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:wght@500;600;700&family=Domine:wght@400;500;600;700&family=Fraunces:opsz,wght@6..72,600&family=Inter:wght@400;500;600;700;800&family=Silkscreen:wght@400;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
  },
  { rel: "stylesheet", href: styles }
];
function Layout({ children }) {
  return /* @__PURE__ */ jsxs("html", { lang: "en", children: [
    /* @__PURE__ */ jsxs("head", { children: [
      /* @__PURE__ */ jsx("meta", { charSet: "utf-8" }),
      /* @__PURE__ */ jsx("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
      /* @__PURE__ */ jsx(Meta, {}),
      /* @__PURE__ */ jsx(Links, {})
    ] }),
    /* @__PURE__ */ jsxs("body", { children: [
      children,
      /* @__PURE__ */ jsx(ScrollRestoration, {}),
      /* @__PURE__ */ jsx(Scripts, {})
    ] })
  ] });
}
function App() {
  return /* @__PURE__ */ jsx(Outlet, {});
}
const route0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Layout,
  default: App,
  links: links$2
}, Symbol.toStringTag, { value: "Module" }));
function loader$5() {
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "public, max-age=86400" }
  });
}
const route1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  loader: loader$5
}, Symbol.toStringTag, { value: "Module" }));
function loader$4() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#202122"/><path d="M18 14v36M18 50h36" fill="none" stroke="#d3f451" stroke-width="5" stroke-linecap="round"/><path d="M18 40l10-10 8 7 14-17" fill="none" stroke="#f0f0ef" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" }
  });
}
const route2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  loader: loader$4
}, Symbol.toStringTag, { value: "Module" }));
const { Pool } = pg;
let pool;
function getDb() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSLMODE === "disable" ? false : void 0
    });
  }
  return pool;
}
async function ensureSchema() {
  const db = getDb();
  if (!db) return false;
  await db.query("create extension if not exists pgcrypto");
  await db.query(`
    create table if not exists lagoon_users (
      id uuid primary key default gen_random_uuid(),
      name text not null,
      email text not null unique,
      password_hash text not null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  `);
  await db.query(`
    create table if not exists lagoon_quests (
      id text primary key,
      user_id uuid references lagoon_users(id) on delete cascade,
      title text not null,
      type text not null,
      stat text not null,
      xp integer not null check (xp >= 0 and xp <= 1000),
      completed boolean not null default false,
      archived boolean not null default false,
      recurring boolean not null default true,
      scheduled_for date not null default current_date,
      scheduled_time time,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  `);
  await db.query(
    "alter table lagoon_quests add column if not exists archived boolean not null default false"
  );
  await db.query(
    "alter table lagoon_quests add column if not exists recurring boolean not null default true"
  );
  await db.query(
    "alter table lagoon_quests add column if not exists scheduled_for date not null default current_date"
  );
  await db.query(
    "alter table lagoon_quests add column if not exists user_id uuid references lagoon_users(id) on delete cascade"
  );
  await db.query(
    "alter table lagoon_quests add column if not exists scheduled_time time"
  );
  await db.query(
    "alter table lagoon_quests add column if not exists updated_at timestamptz not null default now()"
  );
  await db.query(`
    create table if not exists lagoon_quest_completions (
      quest_id text not null references lagoon_quests(id) on delete cascade,
      completed_on date not null,
      created_at timestamptz not null default now(),
      primary key (quest_id, completed_on)
    );
  `);
  await db.query(`
    create table if not exists lagoon_quest_kept_dates (
      quest_id text not null references lagoon_quests(id) on delete cascade,
      kept_on date not null,
      created_at timestamptz not null default now(),
      primary key (quest_id, kept_on)
    );
  `);
  await db.query(`
    create table if not exists lagoon_quest_occurrence_overrides (
      quest_id text not null references lagoon_quests(id) on delete cascade,
      occurrence_date date not null,
      is_deleted boolean not null default false,
      title text,
      type text,
      stat text,
      xp integer check (xp is null or (xp >= 0 and xp <= 1000)),
      scheduled_time time,
      primary key (quest_id, occurrence_date)
    );
  `);
  await db.query("create index if not exists lagoon_quests_user_date_idx on lagoon_quests(user_id, scheduled_for)");
  await db.query("create index if not exists lagoon_quest_completions_date_idx on lagoon_quest_completions(completed_on)");
  await db.query(`
    create table if not exists lagoon_sessions (
      id uuid primary key,
      user_id uuid not null references lagoon_users(id) on delete cascade,
      expires_at timestamptz not null,
      created_at timestamptz not null default now()
    );
  `);
  await db.query("create index if not exists lagoon_sessions_user_idx on lagoon_sessions(user_id)");
  await db.query("create index if not exists lagoon_sessions_expiry_idx on lagoon_sessions(expires_at)");
  await db.query(`
    create table if not exists lagoon_migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    );
  `);
  const client = await db.connect();
  try {
    await client.query("begin");
    const migration = await client.query(
      "insert into lagoon_migrations(name) values('completion-history-backfill-v1') on conflict do nothing returning name"
    );
    if (migration.rowCount) {
      await client.query(`
        insert into lagoon_quest_completions(quest_id, completed_on)
        select id, current_date from lagoon_quests where completed = true
        on conflict do nothing
      `);
    }
    const keptMigration = await client.query(
      "insert into lagoon_migrations(name) values('kept-dates-backfill-v1') on conflict do nothing returning name"
    );
    if (keptMigration.rowCount) {
      await client.query(`
        insert into lagoon_quest_kept_dates(quest_id, kept_on)
        select c.quest_id, c.completed_on
        from lagoon_quest_completions c
        join lagoon_quests q on q.id = c.quest_id
        where q.archived = true
        on conflict do nothing
      `);
    }
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
  await db.query("update lagoon_quests set stat = 'KNOWLEDGE' where stat = 'FOCUS'");
  return true;
}
const scrypt = promisify(scrypt$1);
const sessionIdleTimeoutDays = 3;
const sessionCookie = createCookie("angelus_session", {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  secure: process.env.NODE_ENV === "production",
  secrets: [process.env.SESSION_SECRET || "change-this-session-secret"],
  maxAge: 60 * 60 * 24 * 365
});
async function hashPassword(password) {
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
async function getUserId(request) {
  var _a;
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
    [sessionId, sessionIdleTimeoutDays]
  );
  return ((_a = result.rows[0]) == null ? void 0 : _a.user_id) ?? null;
}
async function requireUserId(request) {
  const userId = await getUserId(request);
  if (!userId) throw redirect("/login");
  return userId;
}
async function createUser({ name, email, password }) {
  const db = getDb();
  if (!db) throw new Error("Database is not configured.");
  await ensureSchema();
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const result = await db.query(
    `insert into lagoon_users(name,email,password_hash)
     values($1,$2,$3)
     returning id,name,email`,
    [name.trim(), normalizedEmail, passwordHash]
  );
  return result.rows[0];
}
async function validateUser(email, password) {
  const db = getDb();
  if (!db) return null;
  await ensureSchema();
  const result = await db.query(
    `select id,name,email,password_hash
     from lagoon_users where email = $1`,
    [email.trim().toLowerCase()]
  );
  const user = result.rows[0];
  if (!user || !await verifyPassword(password, user.password_hash)) return null;
  return { id: user.id, name: user.name, email: user.email };
}
async function createUserSession(request, userId) {
  const db = getDb();
  await ensureSchema();
  const sessionId = randomUUID();
  await db.query(
    `insert into lagoon_sessions(id,user_id,expires_at)
     values($1,$2,now() + ($3::int * interval '1 day'))`,
    [sessionId, userId, sessionIdleTimeoutDays]
  );
  const headers = new Headers();
  headers.set("Set-Cookie", await sessionCookie.serialize(sessionId));
  return headers;
}
async function logout(request) {
  const sessionId = await sessionCookie.parse(request.headers.get("Cookie"));
  if (sessionId) {
    const db = getDb();
    if (db) await db.query("delete from lagoon_sessions where id = $1", [sessionId]);
  }
  const headers = new Headers();
  headers.set("Set-Cookie", await sessionCookie.serialize("", { maxAge: 0 }));
  return redirect("/login", { headers });
}
async function action$3({ request }) {
  return logout(request);
}
async function loader$3({ request }) {
  return logout(request);
}
const route3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$3,
  loader: loader$3
}, Symbol.toStringTag, { value: "Module" }));
const authStyles = "/assets/auth-Chw1K1-h.css";
const links$1 = () => [{ rel: "stylesheet", href: authStyles }];
async function loader$2({ request }) {
  if (await getUserId(request)) return redirect("/");
  return json({});
}
async function action$2({ request }) {
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!name || !email || !password) return json({ error: "Name, email, and password are required." }, { status: 400 });
  if (password.length < 8) return json({ error: "Password must be at least 8 characters." }, { status: 400 });
  try {
    const user = await createUser({ name, email, password });
    const headers = await createUserSession(request, user.id);
    return redirect("/", { headers });
  } catch (error) {
    if (String(error == null ? void 0 : error.code) === "23505") return json({ error: "An account with this email already exists." }, { status: 409 });
    throw error;
  }
}
function meta$2() {
  return [{ title: "Sign Up - Day - 1" }];
}
function Signup() {
  const actionData = useActionData();
  return /* @__PURE__ */ jsx("main", { className: "auth-page", children: /* @__PURE__ */ jsxs("section", { className: "auth-card", children: [
    /* @__PURE__ */ jsx("p", { className: "auth-brand", children: "Day - 1" }),
    /* @__PURE__ */ jsx("h1", { children: "Create account" }),
    /* @__PURE__ */ jsx("p", { children: "Start tracking your daily quests." }),
    (actionData == null ? void 0 : actionData.error) && /* @__PURE__ */ jsx("p", { className: "auth-error", children: actionData.error }),
    /* @__PURE__ */ jsxs(Form, { method: "post", children: [
      /* @__PURE__ */ jsxs("label", { children: [
        "Name",
        /* @__PURE__ */ jsx("input", { name: "name", autoComplete: "name", required: true })
      ] }),
      /* @__PURE__ */ jsxs("label", { children: [
        "Email",
        /* @__PURE__ */ jsx("input", { name: "email", type: "email", autoComplete: "email", required: true })
      ] }),
      /* @__PURE__ */ jsxs("label", { children: [
        "Password",
        /* @__PURE__ */ jsx("input", { name: "password", type: "password", autoComplete: "new-password", minLength: 8, required: true })
      ] }),
      /* @__PURE__ */ jsx("button", { type: "submit", children: "Sign up" })
    ] }),
    /* @__PURE__ */ jsx(Link, { className: "auth-link", to: "/login", children: "Already have an account? Login" })
  ] }) });
}
const route4 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$2,
  default: Signup,
  links: links$1,
  loader: loader$2,
  meta: meta$2
}, Symbol.toStringTag, { value: "Module" }));
function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function isValidDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = /* @__PURE__ */ new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function shiftDate(key, amount) {
  const date = /* @__PURE__ */ new Date(`${key}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}
function weekStart(key) {
  const date = /* @__PURE__ */ new Date(`${key}T12:00:00Z`);
  const day = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - day);
  return date.toISOString().slice(0, 10);
}
function monthStart(key) {
  return `${key.slice(0, 7)}-01`;
}
function formatDate(key, options = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(/* @__PURE__ */ new Date(`${key}T12:00:00Z`));
}
function datesInRange(start, end) {
  const dates = [];
  for (let date = start; date <= end; date = shiftDate(date, 1)) dates.push(date);
  return dates;
}
function getOccurrences(quests, start, end) {
  return quests.flatMap((quest) => {
    const isDailyOccurrence = quest.type === "DAILY" && quest.recurring !== false;
    let dates = [];
    if (isDailyOccurrence) {
      const firstDate = quest.scheduledFor > start ? quest.scheduledFor : start;
      if (firstDate <= end) dates = datesInRange(firstDate, end);
    } else if (quest.scheduledFor >= start && quest.scheduledFor <= end) {
      dates = [quest.scheduledFor];
    }
    const visibleDates = quest.archived ? dates.filter((date) => (quest.keptDates ?? []).includes(date)) : dates;
    return visibleDates.flatMap((date) => {
      const override = (quest.occurrenceOverrides ?? []).find((item) => item.date === date);
      if (override == null ? void 0 : override.deleted) return [];
      return [{
        ...quest,
        ...override,
        date,
        isDailyOccurrence,
        completed: (quest.completedDates ?? []).includes(date)
      }];
    });
  });
}
const questStatByType = {
  STUDY: "KNOWLEDGE",
  FITNESS: "STRENGTH",
  CREATIVE: "CREATIVITY",
  SOCIAL: "SOCIAL",
  CHALLENGE: "DISCIPLINE",
  DAILY: "DISCIPLINE"
};
const legacySeedTitles = {
  "30 menit jalan kaki": "Take a 30-minute walk",
  "Quest harian kecil": "Complete a small daily quest",
  "Baca 1 bab buku": "Read one chapter",
  "Sapa 3 teman baru": "Reach out to three friends"
};
let memoryQuests = [];
async function loader$1({ request }) {
  const userId = await requireUserId(request);
  const today = dateKey(/* @__PURE__ */ new Date());
  const db = getDb();
  let profile = { name: "Adventurer", email: "" };
  if (db) {
    await ensureSchema();
    const userResult = await db.query("select name,email from lagoon_users where id = $1", [userId]);
    profile = userResult.rows[0] ?? profile;
    const result = await db.query(
      `select id,title,type,stat,xp,archived,recurring,scheduled_for::text as scheduled_for,
              scheduled_time::text as scheduled_time
       from lagoon_quests where user_id = $1 order by created_at asc`,
      [userId]
    );
    const completionResult = await db.query(
      `select c.quest_id,c.completed_on::text as completed_on
       from lagoon_quest_completions c
       join lagoon_quests q on q.id = c.quest_id
       where q.user_id = $1`,
      [userId]
    );
    const completionDates = /* @__PURE__ */ new Map();
    completionResult.rows.forEach(({ quest_id, completed_on }) => {
      const dates = completionDates.get(quest_id) ?? [];
      dates.push(completed_on);
      completionDates.set(quest_id, dates);
    });
    const keptResult = await db.query(
      `select k.quest_id,k.kept_on::text as kept_on
       from lagoon_quest_kept_dates k
       join lagoon_quests q on q.id = k.quest_id
       where q.user_id = $1`,
      [userId]
    );
    const keptDates = /* @__PURE__ */ new Map();
    keptResult.rows.forEach(({ quest_id, kept_on }) => {
      const dates = keptDates.get(quest_id) ?? [];
      dates.push(kept_on);
      keptDates.set(quest_id, dates);
    });
    const overrideResult = await db.query(
      `select o.quest_id,o.occurrence_date::text as occurrence_date,o.is_deleted,
              o.title,o.type,o.stat,o.xp,o.scheduled_time::text as scheduled_time
       from lagoon_quest_occurrence_overrides o
       join lagoon_quests q on q.id = o.quest_id
       where q.user_id = $1`,
      [userId]
    );
    const occurrenceOverrides = /* @__PURE__ */ new Map();
    overrideResult.rows.forEach((override) => {
      var _a;
      const overrides = occurrenceOverrides.get(override.quest_id) ?? [];
      overrides.push({
        date: override.occurrence_date,
        deleted: override.is_deleted,
        ...override.is_deleted ? {} : {
          title: override.title,
          type: override.type,
          stat: override.stat,
          xp: override.xp,
          scheduledTime: ((_a = override.scheduled_time) == null ? void 0 : _a.slice(0, 5)) ?? ""
        }
      });
      occurrenceOverrides.set(override.quest_id, overrides);
    });
    return json({
      quests: result.rows.map((quest) => {
        var _a;
        return {
          id: quest.id,
          title: legacySeedTitles[quest.title] ?? quest.title,
          type: quest.type,
          stat: questStatByType[quest.type] ?? (quest.stat === "FOCUS" ? "KNOWLEDGE" : quest.stat),
          xp: quest.xp,
          archived: Boolean(quest.archived),
          recurring: quest.recurring !== false,
          scheduledFor: quest.scheduled_for,
          scheduledTime: ((_a = quest.scheduled_time) == null ? void 0 : _a.slice(0, 5)) ?? "",
          completedDates: completionDates.get(quest.id) ?? [],
          keptDates: keptDates.get(quest.id) ?? [],
          occurrenceOverrides: occurrenceOverrides.get(quest.id) ?? []
        };
      }),
      database: true,
      profile,
      today
    });
  }
  return json({ quests: memoryQuests, database: Boolean(db), profile, today });
}
async function action$1({ request }) {
  var _a, _b;
  const userId = await requireUserId(request);
  const form = await request.formData();
  const intent = form.get("intent");
  const db = getDb();
  if (db) await ensureSchema();
  if (intent === "update_profile") {
    const name = String(form.get("name") ?? "").trim().slice(0, 60);
    if (!name) return json({ error: "Name is required." }, { status: 400 });
    if (db) {
      await db.query("update lagoon_users set name = $1, updated_at = now() where id = $2", [name, userId]);
    }
    return json({ ok: true, profile: { name } });
  }
  if (intent === "toggle") {
    const id = String(form.get("id") ?? "").trim();
    const completedOn = String(form.get("date") ?? "");
    const completed = form.get("completed") === "true";
    if (!id) return json({ error: "The quest is invalid." }, { status: 400 });
    if (!isValidDateKey(completedOn)) {
      return json({ error: "The quest date is invalid." }, { status: 400 });
    }
    if (db) {
      const client = await db.connect();
      try {
        await client.query("begin");
        const quest = await client.query("select id from lagoon_quests where id = $1 and user_id = $2 for update", [id, userId]);
        if (!quest.rowCount) {
          await client.query("rollback");
          return json({ error: "The quest could not be found." }, { status: 404 });
        }
        if (completed) {
          await client.query(
            "insert into lagoon_quest_completions(quest_id, completed_on) values($1,$2) on conflict do nothing",
            [id, completedOn]
          );
        } else {
          await client.query(
            "delete from lagoon_quest_completions where quest_id = $1 and completed_on = $2",
            [id, completedOn]
          );
        }
        await client.query(
          "update lagoon_quests set completed = exists(select 1 from lagoon_quest_completions where quest_id = $1 and completed_on = current_date) where id = $1",
          [id]
        );
        await client.query("commit");
      } catch (error) {
        await client.query("rollback");
        throw error;
      } finally {
        client.release();
      }
    } else {
      memoryQuests = memoryQuests.map(
        (quest) => quest.id === id ? {
          ...quest,
          completedDates: completed ? [.../* @__PURE__ */ new Set([...quest.completedDates ?? [], completedOn])] : (quest.completedDates ?? []).filter((date) => date !== completedOn)
        } : quest
      );
    }
    return json({ ok: true });
  }
  if (intent === "update") {
    const id = String(form.get("id") ?? "").trim();
    const editingDate = String(form.get("date") ?? "");
    const type = String(form.get("type") ?? "");
    const scheduledTime = String(form.get("scheduledTime") ?? "").trim();
    const xpValue = Number(form.get("xp"));
    const quest = {
      id,
      title: String(form.get("title") ?? "").trim().slice(0, 120),
      type,
      stat: questStatByType[type],
      xp: Math.min(1e3, Math.max(0, Number.isFinite(xpValue) ? xpValue : 0)),
      scheduledFor: String(form.get("scheduledFor") ?? ""),
      scheduledTime
    };
    if (!id) return json({ error: "The quest is invalid." }, { status: 400 });
    if (!isValidDateKey(editingDate)) {
      return json({ error: "The quest date is invalid." }, { status: 400 });
    }
    if (!quest.title) return json({ error: "A quest title is required." }, { status: 400 });
    if (!quest.stat) return json({ error: "The quest category is invalid." }, { status: 400 });
    if (!isValidDateKey(quest.scheduledFor)) {
      return json({ error: "The scheduled date is invalid." }, { status: 400 });
    }
    if (scheduledTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(scheduledTime)) {
      return json({ error: "The quest time is invalid." }, { status: 400 });
    }
    if (db) {
      const client = await db.connect();
      try {
        await client.query("begin");
        const existing = await client.query(
          "select id,type,recurring from lagoon_quests where id = $1 and user_id = $2 for update",
          [id, userId]
        );
        if (!existing.rowCount) {
          await client.query("rollback");
          return json({ error: "The quest could not be found." }, { status: 404 });
        }
        if (existing.rows[0].type === "DAILY" && existing.rows[0].recurring) {
          const completion2 = await client.query(
            "select 1 from lagoon_quest_completions where quest_id = $1 and completed_on = $2 limit 1",
            [id, editingDate]
          );
          if (completion2.rowCount) {
            await client.query("rollback");
            return json({ error: "Completed quest occurrences can't be edited." }, { status: 409 });
          }
          await client.query(
            `insert into lagoon_quest_occurrence_overrides
               (quest_id,occurrence_date,is_deleted,title,type,stat,xp,scheduled_time)
             values($1,$2,false,$3,$4,$5,$6,$7)
             on conflict (quest_id,occurrence_date) do update set
               is_deleted = false, title = excluded.title, type = excluded.type,
               stat = excluded.stat, xp = excluded.xp, scheduled_time = excluded.scheduled_time`,
            [id, editingDate, quest.title, quest.type, quest.stat, quest.xp, scheduledTime || null]
          );
          await client.query("commit");
          return json({
            ok: true,
            occurrenceOverride: {
              questId: id,
              date: editingDate,
              title: quest.title,
              type: quest.type,
              stat: quest.stat,
              xp: quest.xp,
              scheduledTime,
              deleted: false
            }
          });
        }
        const completion = await client.query(
          "select 1 from lagoon_quest_completions where quest_id = $1 limit 1",
          [id]
        );
        if (completion.rowCount) {
          await client.query("rollback");
          return json({ error: "Completed quests can't be edited." }, { status: 409 });
        }
        await client.query(
          `update lagoon_quests
           set title = $3, type = $4, stat = $5, xp = $6,
               scheduled_for = $7, scheduled_time = $8, updated_at = now()
           where id = $1 and user_id = $2`,
          [id, userId, quest.title, quest.type, quest.stat, quest.xp, quest.scheduledFor, scheduledTime || null]
        );
        await client.query("commit");
      } catch (error) {
        await client.query("rollback");
        throw error;
      } finally {
        client.release();
      }
    } else {
      const existing = memoryQuests.find((item) => item.id === id);
      if (!existing) return json({ error: "The quest could not be found." }, { status: 404 });
      if (existing.type === "DAILY" && existing.recurring !== false) {
        if ((existing.completedDates ?? []).includes(editingDate)) {
          return json({ error: "Completed quest occurrences can't be edited." }, { status: 409 });
        }
        const occurrenceOverride = {
          date: editingDate,
          title: quest.title,
          type: quest.type,
          stat: quest.stat,
          xp: quest.xp,
          scheduledTime,
          deleted: false
        };
        memoryQuests = memoryQuests.map((item) => item.id === id ? {
          ...item,
          occurrenceOverrides: [
            ...(item.occurrenceOverrides ?? []).filter((override) => override.date !== editingDate),
            occurrenceOverride
          ]
        } : item);
        return json({
          ok: true,
          occurrenceOverride: { ...occurrenceOverride, questId: id }
        });
      }
      if ((existing.completedDates ?? []).length) {
        return json({ error: "Completed quests can't be edited." }, { status: 409 });
      }
      memoryQuests = memoryQuests.map((item) => item.id === id ? { ...item, ...quest } : item);
    }
    return json({ ok: true, quest });
  }
  if (intent === "delete") {
    const id = String(form.get("id") ?? "").trim();
    if (!id) return json({ error: "The quest is invalid." }, { status: 400 });
    const occurrenceDate = String(form.get("date") ?? "");
    const deleteAll = form.get("deleteAll") === "true";
    if (db) {
      const client = await db.connect();
      try {
        await client.query("begin");
        const existing = await client.query(
          "select id,type,recurring from lagoon_quests where id = $1 and user_id = $2 for update",
          [id, userId]
        );
        if (!existing.rowCount) {
          await client.query("rollback");
          return json({ error: "The quest could not be found." }, { status: 404 });
        }
        if (existing.rows[0].type === "DAILY" && existing.rows[0].recurring && deleteAll) {
          await client.query(
            "update lagoon_quests set archived = true, updated_at = now() where id = $1 and user_id = $2",
            [id, userId]
          );
          await client.query(
            `insert into lagoon_quest_kept_dates(quest_id, kept_on)
             select quest_id, completed_on from lagoon_quest_completions where quest_id = $1
             on conflict do nothing`,
            [id]
          );
          await client.query("commit");
          return json({ ok: true, archivedId: id });
        }
        if (existing.rows[0].type === "DAILY" && existing.rows[0].recurring) {
          if (!isValidDateKey(occurrenceDate)) {
            await client.query("rollback");
            return json({ error: "The quest date is invalid." }, { status: 400 });
          }
          const completion2 = await client.query(
            "select 1 from lagoon_quest_completions where quest_id = $1 and completed_on = $2 limit 1",
            [id, occurrenceDate]
          );
          if (completion2.rowCount) {
            await client.query("rollback");
            return json({ error: "Completed quest occurrences can't be deleted." }, { status: 409 });
          }
          await client.query(
            `insert into lagoon_quest_occurrence_overrides
               (quest_id,occurrence_date,is_deleted)
             values($1,$2,true)
             on conflict (quest_id,occurrence_date) do update set
               is_deleted = true, title = null, type = null, stat = null, xp = null, scheduled_time = null`,
            [id, occurrenceDate]
          );
          await client.query("commit");
          return json({ ok: true, deletedId: id, deletedOccurrenceDate: occurrenceDate });
        }
        const completion = await client.query(
          "select 1 from lagoon_quest_completions where quest_id = $1 limit 1",
          [id]
        );
        if (completion.rowCount) {
          await client.query("rollback");
          return json({ error: "Completed quests can't be deleted." }, { status: 409 });
        }
        await client.query("delete from lagoon_quests where id = $1 and user_id = $2", [id, userId]);
        await client.query("commit");
      } catch (error) {
        await client.query("rollback");
        throw error;
      } finally {
        client.release();
      }
    } else {
      const existing = memoryQuests.find((item) => item.id === id);
      if (!existing) return json({ error: "The quest could not be found." }, { status: 404 });
      if (existing.type === "DAILY" && existing.recurring !== false) {
        if (deleteAll) {
          memoryQuests = memoryQuests.map((item) => item.id === id ? { ...item, archived: true, keptDates: [...item.completedDates ?? []] } : item);
          return json({ ok: true, archivedId: id });
        }
        if (!isValidDateKey(occurrenceDate)) {
          return json({ error: "The quest date is invalid." }, { status: 400 });
        }
        if ((existing.completedDates ?? []).includes(occurrenceDate)) {
          return json({ error: "Completed quest occurrences can't be deleted." }, { status: 409 });
        }
        const occurrenceOverride = { date: occurrenceDate, deleted: true };
        memoryQuests = memoryQuests.map((item) => item.id === id ? {
          ...item,
          occurrenceOverrides: [
            ...(item.occurrenceOverrides ?? []).filter((override) => override.date !== occurrenceDate),
            occurrenceOverride
          ]
        } : item);
        return json({ ok: true, deletedId: id, deletedOccurrenceDate: occurrenceDate });
      }
      if ((existing.completedDates ?? []).length) {
        return json({ error: "Completed quests can't be deleted." }, { status: 409 });
      }
      memoryQuests = memoryQuests.filter((item) => item.id !== id);
    }
    return json({ ok: true, deletedId: id });
  }
  if (intent === "create") {
    const type = String(form.get("type") ?? "");
    const today = dateKey(/* @__PURE__ */ new Date());
    const scheduledTime = String(form.get("scheduledTime") ?? "").trim();
    const quest = {
      id: ((_b = (_a = globalThis.crypto) == null ? void 0 : _a.randomUUID) == null ? void 0 : _b.call(_a)) ?? `${Date.now()}`,
      title: String(form.get("title") ?? "").trim().slice(0, 120),
      type,
      stat: questStatByType[type] ?? "DISCIPLINE",
      recurring: type === "DAILY" && String(form.get("recurring")) !== "false",
      xp: Math.min(1e3, Math.max(0, Number(form.get("xp")) || 0)),
      scheduledFor: String(form.get("scheduledFor") || today),
      scheduledTime,
      completedDates: []
    };
    if (!quest.title) return json({ error: "A quest title is required." }, { status: 400 });
    if (!questStatByType[type]) return json({ error: "The quest category is invalid." }, { status: 400 });
    if (!isValidDateKey(quest.scheduledFor)) {
      return json({ error: "The quest date is invalid." }, { status: 400 });
    }
    if (quest.scheduledTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(quest.scheduledTime)) {
      return json({ error: "The quest time is invalid." }, { status: 400 });
    }
    if (db) {
      await db.query(
        `insert into lagoon_quests(id,user_id,title,type,stat,xp,completed,recurring,scheduled_for,scheduled_time)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [quest.id, userId, quest.title, quest.type, quest.stat, quest.xp, false, quest.recurring, quest.scheduledFor, quest.scheduledTime || null]
      );
    } else {
      memoryQuests = [...memoryQuests, quest];
    }
    return json({ ok: true, quest });
  }
  return redirect("/");
}
function meta$1() {
  return [{ title: "Day - 1" }, { name: "description", content: "Your daily quest and progress dashboard" }];
}
const statBase = {
  KNOWLEDGE: 0,
  STRENGTH: 0,
  CREATIVITY: 0,
  SOCIAL: 0,
  DISCIPLINE: 0
};
function wrapDegrees(value) {
  return (value % 360 + 360) % 360;
}
function StatCube({ stats, level, large = false, onOpen }) {
  const cubeRef = useRef(null);
  const rotation = useRef({ x: -24, y: -32 });
  const drag = useRef(null);
  const velocity = useRef({ x: 0, y: 0 });
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame;
    const loop = () => {
      if (!drag.current) {
        const speed = velocity.current;
        if (Math.abs(speed.x) > 0.04 || Math.abs(speed.y) > 0.04) {
          rotation.current.x = wrapDegrees(rotation.current.x + speed.x);
          rotation.current.y += speed.y;
          speed.x *= 0.94;
          speed.y *= 0.94;
        } else if (!reduceMotion) {
          rotation.current.y += 0.08;
        }
      }
      if (cubeRef.current) {
        cubeRef.current.style.transform = `rotateX(${rotation.current.x}deg) rotateY(${rotation.current.y}deg)`;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);
  function startDrag(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: 0 };
    velocity.current = { x: 0, y: 0 };
    suppressClick.current = false;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }
  function moveDrag(event) {
    const activeDrag = drag.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    const dx = event.clientX - activeDrag.x;
    const dy = event.clientY - activeDrag.y;
    activeDrag.moved += Math.abs(dx) + Math.abs(dy);
    activeDrag.x = event.clientX;
    activeDrag.y = event.clientY;
    const turnX = -dy * 0.65;
    const turnY = dx * 0.65;
    rotation.current.x = wrapDegrees(rotation.current.x + turnX);
    rotation.current.y += turnY;
    velocity.current = { x: turnX, y: turnY };
    if (activeDrag.moved > 6) suppressClick.current = true;
    if (cubeRef.current) {
      cubeRef.current.style.transform = `rotateX(${rotation.current.x}deg) rotateY(${rotation.current.y}deg)`;
    }
    event.preventDefault();
  }
  function endDrag(event) {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (suppressClick.current) {
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 0);
    }
  }
  function handleKeyDown(event) {
    const step = event.shiftKey ? 20 : 10;
    if (event.key === "ArrowLeft") rotation.current.y -= step;
    else if (event.key === "ArrowRight") rotation.current.y += step;
    else if (event.key === "ArrowUp") rotation.current.x = wrapDegrees(rotation.current.x + step);
    else if (event.key === "ArrowDown") rotation.current.x = wrapDegrees(rotation.current.x - step);
    else return;
    velocity.current = { x: 0, y: 0 };
    if (cubeRef.current) {
      cubeRef.current.style.transform = `rotateX(${rotation.current.x}deg) rotateY(${rotation.current.y}deg)`;
    }
    event.preventDefault();
  }
  return /* @__PURE__ */ jsx(
    "button",
    {
      className: `cube-btn${dragging ? " dragging" : ""}${large ? " is-large" : ""}`,
      type: "button",
      "aria-label": "Rotate the stats cube with your mouse or touch. Use the arrow keys to rotate, or press Enter to enlarge the cube.",
      title: "Drag to rotate · Enter to enlarge",
      onPointerDown: startDrag,
      onPointerMove: moveDrag,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onKeyDown: handleKeyDown,
      onClick: () => {
        if (!suppressClick.current && onOpen) onOpen();
      },
      children: /* @__PURE__ */ jsxs("div", { className: "cube", ref: cubeRef, children: [
        /* @__PURE__ */ jsxs("div", { className: "face f-front", children: [
          /* @__PURE__ */ jsx(Brain, { "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { children: "KNOWLEDGE" }),
          /* @__PURE__ */ jsx("b", { children: stats.KNOWLEDGE })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "face f-right", children: [
          /* @__PURE__ */ jsx(Dumbbell, { "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { children: "STRENGTH" }),
          /* @__PURE__ */ jsx("b", { children: stats.STRENGTH })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "face f-back", children: [
          /* @__PURE__ */ jsx(Lightbulb, { "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { children: "CREATIVITY" }),
          /* @__PURE__ */ jsx("b", { children: stats.CREATIVITY })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "face f-left", children: [
          /* @__PURE__ */ jsx(UsersRound, { "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { children: "SOCIAL" }),
          /* @__PURE__ */ jsx("b", { children: stats.SOCIAL })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "face f-top", children: [
          /* @__PURE__ */ jsx(Target, { "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { children: "DISCIPLINE" }),
          /* @__PURE__ */ jsx("b", { children: stats.DISCIPLINE })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "face f-bottom", children: [
          /* @__PURE__ */ jsx(Crown, { "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { children: "LEVEL" }),
          /* @__PURE__ */ jsx("b", { children: String(level).padStart(2, "0") })
        ] })
      ] })
    }
  );
}
function QuestToggle({ quest, date }) {
  var _a;
  const fetcher = useFetcher();
  const isCompleted = quest.completed;
  return /* @__PURE__ */ jsxs(fetcher.Form, { method: "post", action: "/?index", className: "quest-form", children: [
    /* @__PURE__ */ jsx("input", { type: "hidden", name: "intent", value: "toggle" }),
    /* @__PURE__ */ jsx("input", { type: "hidden", name: "id", value: quest.id }),
    /* @__PURE__ */ jsx("input", { type: "hidden", name: "date", value: date }),
    /* @__PURE__ */ jsx("input", { type: "hidden", name: "completed", value: !isCompleted }),
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "submit",
        className: "check",
        disabled: fetcher.state !== "idle",
        "aria-label": `${isCompleted ? "Mark incomplete" : "Mark complete"}: ${quest.title}`,
        children: isCompleted ? /* @__PURE__ */ jsx(Check, { size: 16, strokeWidth: 3.25, "aria-hidden": "true" }) : null
      }
    ),
    ((_a = fetcher.data) == null ? void 0 : _a.error) && /* @__PURE__ */ jsx("span", { className: "error", role: "alert", children: fetcher.data.error })
  ] });
}
function DateNavigator({ date, today, onChange }) {
  return /* @__PURE__ */ jsxs("div", { className: "date-nav", "aria-label": "Choose a date", children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        className: `today-btn${date === today ? " is-active" : ""}`,
        type: "button",
        disabled: date === today,
        "aria-pressed": date === today,
        onClick: () => onChange(today),
        children: "Today"
      }
    ),
    /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Previous day", onClick: () => onChange(shiftDate(date, -1)), children: "‹" }),
    /* @__PURE__ */ jsx(
      "input",
      {
        type: "date",
        "aria-label": "Choose date",
        value: date,
        onChange: (event) => {
          if (event.target.value) onChange(event.target.value);
        }
      }
    ),
    /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Next day", onClick: () => onChange(shiftDate(date, 1)), children: "›" })
  ] });
}
const questCategories = [
  { value: "STUDY", label: "Study", description: "Learning and new skills", Icon: Brain },
  { value: "FITNESS", label: "Fitness", description: "Movement and strength", Icon: Dumbbell },
  { value: "CREATIVE", label: "Creative", description: "Ideas and making things", Icon: Lightbulb },
  { value: "SOCIAL", label: "Social", description: "People and connection", Icon: UsersRound },
  { value: "CHALLENGE", label: "Challenge", description: "A personal test", Icon: Target },
  { value: "DAILY", label: "Daily", description: "A steady daily habit", Icon: Sparkles }
];
function QuestCategoryDropdown({ value, onChange }) {
  var _a;
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const optionRefs = useRef([]);
  const selected = questCategories.find((category) => category.value === value) ?? null;
  const SelectedIcon = selected == null ? void 0 : selected.Icon;
  function updateMenuPosition() {
    var _a2;
    const rect = (_a2 = triggerRef.current) == null ? void 0 : _a2.getBoundingClientRect();
    if (!rect) return;
    const maxHeight = Math.min(264, window.innerHeight - 24);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < maxHeight + 12 && rect.top > spaceBelow;
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - rect.width - 12));
    const top = openAbove ? Math.max(12, rect.top - maxHeight - 8) : Math.min(window.innerHeight - maxHeight - 12, rect.bottom + 8);
    setMenuPosition({ top, left, width: rect.width, maxHeight });
  }
  useEffect(() => {
    if (!open) return void 0;
    const closeOnOutside = (event) => {
      var _a2, _b;
      if (!((_a2 = rootRef.current) == null ? void 0 : _a2.contains(event.target)) && !((_b = menuRef.current) == null ? void 0 : _b.contains(event.target))) setOpen(false);
    };
    const closeOnEscape = (event) => {
      var _a2;
      if (event.key === "Escape") {
        setOpen(false);
        (_a2 = triggerRef.current) == null ? void 0 : _a2.focus();
      }
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    requestAnimationFrame(updateMenuPosition);
    const selectedIndex = questCategories.findIndex((category) => category.value === value);
    requestAnimationFrame(() => {
      var _a2, _b, _c;
      if (selectedIndex >= 0) {
        (_a2 = optionRefs.current[selectedIndex]) == null ? void 0 : _a2.focus();
        (_b = optionRefs.current[selectedIndex]) == null ? void 0 : _b.scrollIntoView({ block: "nearest" });
      } else {
        (_c = optionRefs.current[0]) == null ? void 0 : _c.focus();
      }
    });
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [open, value]);
  function moveOptionFocus(event, index) {
    var _a2, _b;
    let nextIndex = index;
    if (event.key === "ArrowDown") nextIndex = (index + 1) % questCategories.length;
    else if (event.key === "ArrowUp") nextIndex = (index - 1 + questCategories.length) % questCategories.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = questCategories.length - 1;
    else return;
    event.preventDefault();
    (_a2 = optionRefs.current[nextIndex]) == null ? void 0 : _a2.focus();
    (_b = optionRefs.current[nextIndex]) == null ? void 0 : _b.scrollIntoView({ block: "nearest" });
  }
  return /* @__PURE__ */ jsxs("div", { className: "category-dropdown", ref: rootRef, children: [
    /* @__PURE__ */ jsx("span", { className: "category-label", id: "quest-category-label", children: "Category" }),
    /* @__PURE__ */ jsx("input", { type: "hidden", name: "type", value }),
    /* @__PURE__ */ jsxs(
      "button",
      {
        className: `category-trigger${open ? " is-open" : ""}`,
        type: "button",
        ref: triggerRef,
        "aria-labelledby": "quest-category-label quest-category-value",
        "aria-haspopup": "listbox",
        "aria-expanded": open,
        onClick: () => {
          if (!open) updateMenuPosition();
          setOpen((isOpen) => !isOpen);
        },
        onKeyDown: (event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
          }
        },
        children: [
          /* @__PURE__ */ jsx("span", { className: "category-icon", children: SelectedIcon ? /* @__PURE__ */ jsx(SelectedIcon, { size: 18, "aria-hidden": "true" }) : null }),
          /* @__PURE__ */ jsxs("span", { className: "category-current", children: [
            /* @__PURE__ */ jsx("b", { id: "quest-category-value", children: (selected == null ? void 0 : selected.label) ?? "Choose category" }),
            /* @__PURE__ */ jsx("small", { children: (selected == null ? void 0 : selected.description) ?? "Select a quest category" })
          ] }),
          /* @__PURE__ */ jsx(ChevronDown, { className: "category-chevron", size: 18, "aria-hidden": "true" })
        ]
      }
    ),
    open && menuPosition && createPortal(
      /* @__PURE__ */ jsx("div", { className: "category-menu", ref: menuRef, role: "listbox", "aria-labelledby": "quest-category-label", style: menuPosition, children: questCategories.map(({ value: categoryValue, label, description, Icon }, index) => /* @__PURE__ */ jsxs(
        "button",
        {
          className: `category-option${categoryValue === value ? " is-selected" : ""}`,
          type: "button",
          role: "option",
          "aria-selected": categoryValue === value,
          ref: (element) => {
            optionRefs.current[index] = element;
          },
          onKeyDown: (event) => moveOptionFocus(event, index),
          onClick: () => {
            var _a2;
            onChange(categoryValue);
            setOpen(false);
            (_a2 = triggerRef.current) == null ? void 0 : _a2.focus();
          },
          children: [
            /* @__PURE__ */ jsx("span", { className: "category-icon", children: /* @__PURE__ */ jsx(Icon, { size: 17, "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsxs("span", { className: "category-current", children: [
              /* @__PURE__ */ jsx("b", { children: label }),
              /* @__PURE__ */ jsx("small", { children: description })
            ] }),
            categoryValue === value && /* @__PURE__ */ jsx(Check, { className: "category-check", size: 17, "aria-hidden": "true" })
          ]
        },
        categoryValue
      )) }),
      ((_a = rootRef.current) == null ? void 0 : _a.closest(".app")) ?? document.body
    )
  ] });
}
function Dashboard() {
  var _a;
  const { quests: initialQuests, database, profile: initialProfile, today } = useLoaderData();
  useActionData();
  const [quests, setQuests] = useState(initialQuests);
  const [view, setView] = useState("home");
  const [selectedDate, setSelectedDate] = useState(today);
  const [recapDate, setRecapDate] = useState(today);
  const [drawer, setDrawer] = useState(false);
  const [editingQuest, setEditingQuest] = useState(null);
  const [editFetcherKey, setEditFetcherKey] = useState(0);
  const [questToDelete, setQuestToDelete] = useState(null);
  const [deleteAllDays, setDeleteAllDays] = useState(false);
  const [repeatDaily, setRepeatDaily] = useState(true);
  const [xp, setXp] = useState(0);
  const [questCategory, setQuestCategory] = useState("");
  const [storageLoaded, setStorageLoaded] = useState(database);
  const [profileOpen, setProfileOpen] = useState(false);
  const [cubeExpanded, setCubeExpanded] = useState(false);
  const [profile, setProfile] = useState(initialProfile);
  const [createError, setCreateError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [toast, setToast] = useState(null);
  const createFetcher = useFetcher();
  const editFetcher = useFetcher({ key: `quest-edit-${editFetcherKey}` });
  const deleteFetcher = useFetcher();
  const createSubmissionRef = useRef(false);
  const editSubmissionRef = useRef(false);
  const deleteSubmissionRef = useRef(false);
  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);
  useEffect(() => {
    if (database) setQuests(initialQuests);
  }, [database, initialQuests]);
  useEffect(() => {
    if (drawer) {
      setXp((editingQuest == null ? void 0 : editingQuest.xp) ?? 0);
      setQuestCategory((editingQuest == null ? void 0 : editingQuest.type) ?? "");
    }
  }, [drawer, editingQuest]);
  useEffect(() => {
    var _a2, _b;
    if (createFetcher.state !== "idle") {
      createSubmissionRef.current = true;
      return;
    }
    if (!createSubmissionRef.current) return;
    createSubmissionRef.current = false;
    if ((_a2 = createFetcher.data) == null ? void 0 : _a2.error) {
      setCreateError(createFetcher.data.error);
      return;
    }
    if (!((_b = createFetcher.data) == null ? void 0 : _b.quest)) return;
    setCreateError("");
    setQuests((items) => items.some((quest) => quest.id === createFetcher.data.quest.id) ? items : [...items, createFetcher.data.quest]);
    setDrawer(false);
    setEditingQuest(null);
    setToast({ id: Date.now(), message: "Quest created." });
  }, [createFetcher.state, createFetcher.data]);
  useEffect(() => {
    var _a2, _b, _c;
    if (editFetcher.state !== "idle") {
      editSubmissionRef.current = true;
      return;
    }
    if (!editSubmissionRef.current) return;
    editSubmissionRef.current = false;
    if ((_a2 = editFetcher.data) == null ? void 0 : _a2.error) return;
    if ((_b = editFetcher.data) == null ? void 0 : _b.occurrenceOverride) {
      const occurrenceOverride = editFetcher.data.occurrenceOverride;
      setQuests((items) => items.map((quest) => quest.id === occurrenceOverride.questId ? {
        ...quest,
        occurrenceOverrides: [
          ...(quest.occurrenceOverrides ?? []).filter((item) => item.date !== occurrenceOverride.date),
          occurrenceOverride
        ]
      } : quest));
      setToast({ id: Date.now(), message: "Quest updated." });
    } else if ((_c = editFetcher.data) == null ? void 0 : _c.quest) {
      setQuests((items) => items.map(
        (quest) => quest.id === editFetcher.data.quest.id ? { ...quest, ...editFetcher.data.quest } : quest
      ));
      setToast({ id: Date.now(), message: "Quest updated." });
    } else {
      return;
    }
    setDrawer(false);
    setEditingQuest(null);
  }, [editFetcher.state, editFetcher.data]);
  useEffect(() => {
    var _a2, _b, _c, _d, _e;
    if (deleteFetcher.state !== "idle") {
      deleteSubmissionRef.current = true;
      return;
    }
    if (!deleteSubmissionRef.current) return;
    deleteSubmissionRef.current = false;
    if ((_a2 = deleteFetcher.data) == null ? void 0 : _a2.error) {
      setDeleteError(deleteFetcher.data.error);
      return;
    }
    if ((_b = deleteFetcher.data) == null ? void 0 : _b.archivedId) {
      const archivedId = deleteFetcher.data.archivedId;
      setQuests((items) => items.map((quest) => quest.id === archivedId ? { ...quest, archived: true } : quest));
      setQuestToDelete(null);
      setDeleteAllDays(false);
      setToast({ id: Date.now(), message: "Daily quest removed from all days. Completed days are kept." });
      setDeleteError("");
      return;
    }
    if (((_c = deleteFetcher.data) == null ? void 0 : _c.deletedId) && ((_d = deleteFetcher.data) == null ? void 0 : _d.deletedOccurrenceDate)) {
      const { deletedId, deletedOccurrenceDate } = deleteFetcher.data;
      setQuests((items) => items.map((quest) => quest.id === deletedId ? {
        ...quest,
        occurrenceOverrides: [
          ...(quest.occurrenceOverrides ?? []).filter((item) => item.date !== deletedOccurrenceDate),
          { date: deletedOccurrenceDate, deleted: true }
        ]
      } : quest));
      setQuestToDelete(null);
      setToast({ id: Date.now(), message: "Quest deleted." });
    } else if ((_e = deleteFetcher.data) == null ? void 0 : _e.deletedId) {
      setQuests((items) => items.filter((quest) => quest.id !== deleteFetcher.data.deletedId));
      setQuestToDelete(null);
      setToast({ id: Date.now(), message: "Quest deleted." });
    } else {
      return;
    }
    setDeleteError("");
  }, [deleteFetcher.state, deleteFetcher.data]);
  useEffect(() => {
    if (!toast) return void 0;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const saved = localStorage.getItem("angelus-daily");
    if (!database && saved) {
      try {
        setQuests(JSON.parse(saved).map((quest) => {
          const scheduledFor = quest.scheduledFor || today;
          return {
            ...quest,
            title: legacySeedTitles[quest.title] ?? quest.title,
            stat: quest.stat === "FOCUS" ? "KNOWLEDGE" : quest.stat,
            scheduledFor,
            completedDates: Array.isArray(quest.completedDates) ? quest.completedDates : quest.completed ? [scheduledFor] : []
          };
        }));
      } catch {
      }
    }
    if (!database) setStorageLoaded(true);
  }, [database, today]);
  useEffect(() => {
    if (!database && storageLoaded) localStorage.setItem("angelus-daily", JSON.stringify(quests));
  }, [database, quests, storageLoaded]);
  useEffect(() => {
    const syncViewFromHash = () => {
      const hashView = window.location.hash.replace("#", "");
      setView(["home", "quests"].includes(hashView) ? hashView : "home");
    };
    syncViewFromHash();
    window.addEventListener("popstate", syncViewFromHash);
    window.addEventListener("hashchange", syncViewFromHash);
    return () => {
      window.removeEventListener("popstate", syncViewFromHash);
      window.removeEventListener("hashchange", syncViewFromHash);
    };
  }, []);
  useEffect(() => {
    if (!drawer) return void 0;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [drawer]);
  useEffect(() => {
    if (!cubeExpanded) return void 0;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") setCubeExpanded(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [cubeExpanded]);
  const visibleQuests = useMemo(
    () => getOccurrences(quests, selectedDate, selectedDate),
    [quests, selectedDate]
  );
  const completed = visibleQuests.filter((quest) => quest.completed);
  const completedHistory = quests.flatMap(
    (quest) => (quest.completedDates ?? []).map((date) => ({ ...quest, date }))
  );
  const stats = useMemo(() => {
    const next = { ...statBase };
    completedHistory.forEach((quest) => {
      next[quest.stat] = (next[quest.stat] ?? 0) + 1;
    });
    return next;
  }, [completedHistory]);
  const dayXp = completed.reduce((sum, quest) => sum + quest.xp, 0);
  const dailyProgressPercent = visibleQuests.length ? Math.round(completed.length / visibleQuests.length * 100) : 0;
  const weekBegin = weekStart(selectedDate);
  const weekEnd = shiftDate(weekBegin, 6);
  const monthBegin = monthStart(recapDate);
  const nextMonth = /* @__PURE__ */ new Date(`${monthBegin}T12:00:00Z`);
  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
  const monthEnd = shiftDate(nextMonth.toISOString().slice(0, 10), -1);
  const calendarMonthBegin = monthStart(selectedDate);
  const nextCalendarMonth = /* @__PURE__ */ new Date(`${calendarMonthBegin}T12:00:00Z`);
  nextCalendarMonth.setUTCMonth(nextCalendarMonth.getUTCMonth() + 1);
  const calendarMonthEnd = shiftDate(nextCalendarMonth.toISOString().slice(0, 10), -1);
  const weekOccurrences = getOccurrences(quests, weekBegin, weekEnd);
  const monthOccurrences = getOccurrences(quests, monthBegin, monthEnd);
  const calendarMonthOccurrences = getOccurrences(quests, calendarMonthBegin, calendarMonthEnd);
  const weekCompleted = weekOccurrences.filter((quest) => quest.completed);
  const monthCompleted = monthOccurrences.filter((quest) => quest.completed);
  const calendarMonthCompleted = calendarMonthOccurrences.filter((quest) => quest.completed);
  const weekDays = datesInRange(weekBegin, weekEnd).map((date) => {
    const dayQuests = weekOccurrences.filter((quest) => quest.date === date);
    const done = dayQuests.filter((quest) => quest.completed);
    return {
      date,
      count: done.length,
      total: dayQuests.length,
      xp: done.reduce((sum, quest) => sum + quest.xp, 0)
    };
  });
  const monthDays = datesInRange(monthBegin, monthEnd).map((date) => {
    const dayQuests = monthOccurrences.filter((quest) => quest.date === date);
    const done = dayQuests.filter((quest) => quest.completed);
    return {
      date,
      count: done.length,
      total: dayQuests.length,
      progress: dayQuests.length ? Math.round(done.length / dayQuests.length * 100) : 0,
      xp: done.reduce((sum, quest) => sum + quest.xp, 0)
    };
  });
  const calendarMonthDays = datesInRange(calendarMonthBegin, calendarMonthEnd).map((date) => {
    const dayQuests = calendarMonthOccurrences.filter((quest) => quest.date === date);
    const done = dayQuests.filter((quest) => quest.completed);
    return {
      date,
      count: done.length,
      total: dayQuests.length,
      progress: dayQuests.length ? Math.round(done.length / dayQuests.length * 100) : 0,
      xp: done.reduce((sum, quest) => sum + quest.xp, 0)
    };
  });
  const monthOffset = ((/* @__PURE__ */ new Date(`${monthBegin}T12:00:00Z`)).getUTCDay() + 6) % 7;
  const calendarMonthOffset = ((/* @__PURE__ */ new Date(`${calendarMonthBegin}T12:00:00Z`)).getUTCDay() + 6) % 7;
  const totalXp = completedHistory.reduce((sum, quest) => sum + quest.xp, 0);
  const level = Math.floor(totalXp / 1e4) + 1;
  const levelProgress = totalXp % 1e4 / 100;
  const QuestForm = editingQuest ? editFetcher.Form : createFetcher.Form;
  const questFormSubmitting = editingQuest ? editFetcher.state !== "idle" : createFetcher.state !== "idle";
  const dateTitle = selectedDate === today ? "Today" : selectedDate === shiftDate(today, -1) ? "Yesterday" : selectedDate === shiftDate(today, 1) ? "Tomorrow" : formatDate(selectedDate, { day: "numeric", month: "long" });
  function setActiveView(next) {
    setView(next);
    history.pushState({}, "", `#${next}`);
  }
  function shiftRecapMonth(amount) {
    const date = /* @__PURE__ */ new Date(`${monthBegin}T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + amount);
    setRecapDate(date.toISOString().slice(0, 10));
  }
  function selectDate(date) {
    setSelectedDate(date);
    setRecapDate(date);
  }
  function openNewQuest() {
    setEditingQuest(null);
    setCreateError("");
    setRepeatDaily(true);
    setDrawer(true);
  }
  function openQuestEditor(quest) {
    setEditFetcherKey((key) => key + 1);
    setEditingQuest(quest);
    setDrawer(true);
  }
  function closeQuestDrawer() {
    setDrawer(false);
    setEditingQuest(null);
  }
  function deleteQuest(quest) {
    setDeleteError("");
    setDeleteAllDays(false);
    setQuestToDelete(quest);
  }
  function confirmDeleteQuest() {
    if (!questToDelete || deleteFetcher.state !== "idle") return;
    deleteFetcher.submit(
      {
        intent: "delete",
        id: questToDelete.id,
        date: questToDelete.date,
        deleteAll: deleteAllDays ? "true" : "false"
      },
      { method: "post", action: "/?index" }
    );
  }
  function validateQuestSubmission(event) {
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim().slice(0, 120);
    if (!title) return;
    const type = String(form.get("type") ?? questCategory);
    if (!questStatByType[type]) {
      event.preventDefault();
      return;
    }
    setCreateError("");
  }
  return /* @__PURE__ */ jsxs("div", { className: "app theme-arcana", children: [
    /* @__PURE__ */ jsxs("div", { className: "sidebar-nav", "aria-label": "Main navigation", children: [
      [
        { id: "home", Icon: Home, label: "Home" },
        { id: "quests", Icon: CalendarDays, label: "Quests" }
      ].map(({ id, Icon, label }) => /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          className: view === id ? "active" : "",
          "aria-label": label,
          "aria-current": view === id ? "page" : void 0,
          onClick: () => setActiveView(id),
          children: /* @__PURE__ */ jsx(Icon, { size: 20, strokeWidth: 2, "aria-hidden": "true" })
        },
        id
      )),
      /* @__PURE__ */ jsxs("div", { className: "sidebar-bottom", children: [
        /* @__PURE__ */ jsx(Form, { method: "post", action: "/logout", children: /* @__PURE__ */ jsx("button", { className: "sidebar-logout", type: "submit", "aria-label": "Log out", title: "Log out", children: /* @__PURE__ */ jsx(LogOut, { size: 18, strokeWidth: 2.25, "aria-hidden": "true" }) }) }),
        /* @__PURE__ */ jsx("button", { className: "sidebar-profile", type: "button", "aria-label": "Edit profile", title: "Profile", onClick: () => setProfileOpen(true), children: /* @__PURE__ */ jsx(UserRound, { size: 20, strokeWidth: 2, "aria-hidden": "true" }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "app-main", children: [
      /* @__PURE__ */ jsxs("header", { className: "dashboard-topbar", children: [
        /* @__PURE__ */ jsxs("div", { className: "dashboard-greeting", children: [
          /* @__PURE__ */ jsx("span", { className: "kicker", children: "Day - 1" }),
          /* @__PURE__ */ jsx("h1", { children: view === "home" ? `Hello, ${(profile == null ? void 0 : profile.name) || "Adventurer"}!` : "Quest board" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "dashboard-actions", children: [
          (view === "home" || view === "quests") && /* @__PURE__ */ jsx(DateNavigator, { date: selectedDate, today, onChange: selectDate }),
          /* @__PURE__ */ jsx("button", { className: "primary-btn", type: "button", onClick: openNewQuest, children: "+ New quest" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("nav", { className: "mobile-nav", "aria-label": "Mobile navigation", children: [
        [
          { id: "home", Icon: Home, label: "Home" },
          { id: "quests", Icon: CalendarDays, label: "Quests" }
        ].map(({ id, Icon, label }) => /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: view === id ? "active" : "",
            "aria-label": label,
            "aria-current": view === id ? "page" : void 0,
            onClick: () => setActiveView(id),
            children: /* @__PURE__ */ jsx(Icon, { size: 20, strokeWidth: 2, "aria-hidden": "true" })
          },
          id
        )),
        /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Edit profile", onClick: () => setProfileOpen(true), children: /* @__PURE__ */ jsx(UserRound, { size: 20, strokeWidth: 2, "aria-hidden": "true" }) }),
        /* @__PURE__ */ jsx(Form, { method: "post", action: "/logout", children: /* @__PURE__ */ jsx("button", { type: "submit", "aria-label": "Log out", children: /* @__PURE__ */ jsx(LogOut, { size: 20, strokeWidth: 2, "aria-hidden": "true" }) }) })
      ] }),
      view === "home" && /* @__PURE__ */ jsxs("main", { className: "home-view dashboard-grid", children: [
        /* @__PURE__ */ jsxs("section", { className: "glass activity-panel dashboard-overview", children: [
          /* @__PURE__ */ jsxs("div", { className: "panel-head", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { className: "kicker", children: formatDate(selectedDate, { weekday: "long", month: "long", day: "numeric" }) }),
              /* @__PURE__ */ jsx("h2", { children: "Activity overview" })
            ] }),
            /* @__PURE__ */ jsx("span", { className: `activity-pill${dateTitle === "Today" ? " activity-today-label" : ""}`, children: dateTitle })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "overview-metrics", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Quests completed" }),
              /* @__PURE__ */ jsxs("b", { children: [
                completed.length,
                /* @__PURE__ */ jsxs("small", { children: [
                  " / ",
                  visibleQuests.length
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "XP earned" }),
              /* @__PURE__ */ jsxs("b", { children: [
                "+",
                dayXp
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Active days" }),
              /* @__PURE__ */ jsxs("b", { children: [
                new Set(calendarMonthCompleted.map((quest) => quest.date)).size,
                /* @__PURE__ */ jsxs("small", { children: [
                  " / ",
                  calendarMonthDays.length
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "daily-battery-wrap", children: [
            /* @__PURE__ */ jsxs("div", { className: "daily-battery-label", children: [
              /* @__PURE__ */ jsx("span", { children: "Daily quest progress" }),
              /* @__PURE__ */ jsxs("b", { children: [
                dailyProgressPercent,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "daily-battery-row", children: /* @__PURE__ */ jsx(
              "div",
              {
                className: "daily-battery",
                role: "progressbar",
                "aria-label": `Quests completed on ${formatDate(selectedDate)}`,
                "aria-valuemin": 0,
                "aria-valuemax": Math.max(1, visibleQuests.length),
                "aria-valuenow": completed.length,
                "aria-valuetext": `${completed.length} of ${visibleQuests.length} quests completed`,
                children: /* @__PURE__ */ jsx("span", { style: { width: `${dailyProgressPercent}%` } })
              }
            ) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "glass calendar-panel", children: [
          /* @__PURE__ */ jsxs("div", { className: "panel-head", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { className: "kicker", children: "Your routine" }),
              /* @__PURE__ */ jsx("h2", { children: "Active days" })
            ] }),
            /* @__PURE__ */ jsx("span", { className: "calendar-month", children: /* @__PURE__ */ jsx("b", { children: formatDate(calendarMonthBegin, { month: "long", year: "numeric" }) }) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "month-calendar", "aria-label": `Activity calendar for ${formatDate(calendarMonthBegin, { month: "long", year: "numeric" })}`, children: [
            ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => /* @__PURE__ */ jsx("b", { className: "month-weekday", children: day }, day)),
            Array.from({ length: calendarMonthOffset }, (_, index) => /* @__PURE__ */ jsx("span", { className: "month-empty" }, `empty-${index}`)),
            calendarMonthDays.map((day) => /* @__PURE__ */ jsx(
              "button",
              {
                className: `month-day${day.count ? " active" : ""}${day.date === today ? " today" : ""}${day.date === selectedDate ? " selected" : ""}`,
                type: "button",
                "aria-label": `${formatDate(day.date)}: ${day.total ? `${day.count} of ${day.total} quests completed, ${day.progress}%` : "no quests scheduled"}${day.date === today ? ", today" : ""}`,
                title: `${day.count} quests completed · ${day.xp} XP`,
                style: { "--day-progress": `${day.progress}%` },
                onClick: () => selectDate(day.date),
                children: /* @__PURE__ */ jsx("span", { className: `month-day-number${day.progress >= 60 ? " on-fill" : ""}`, children: Number(day.date.slice(-2)) })
              },
              day.date
            ))
          ] })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "glass cube-hero", children: [
          /* @__PURE__ */ jsx("div", { className: "cube-orbit", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("div", { className: "cube-stage", children: /* @__PURE__ */ jsx(StatCube, { stats, level, onOpen: () => setCubeExpanded(true) }) }),
          /* @__PURE__ */ jsxs("div", { className: "cube-hero-footer", children: [
            /* @__PURE__ */ jsxs("div", { className: "cube-level", children: [
              /* @__PURE__ */ jsx("span", { children: "PLAYER LEVEL" }),
              /* @__PURE__ */ jsxs("b", { children: [
                "Lv ",
                String(level).padStart(2, "0")
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "cube-level-track", children: /* @__PURE__ */ jsx("span", { style: { width: `${levelProgress}%` } }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "home-side", children: [
          /* @__PURE__ */ jsxs("section", { className: "glass wellness-panel", children: [
            /* @__PURE__ */ jsx("div", { className: "panel-head", children: /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { className: "kicker", children: "Your progress" }),
              /* @__PURE__ */ jsx("h2", { children: "Player stats" })
            ] }) }),
            /* @__PURE__ */ jsx("div", { className: "wellness-grid", children: Object.entries(stats).map(([name, value]) => {
              const StatIcon = {
                KNOWLEDGE: Brain,
                STRENGTH: Dumbbell,
                CREATIVITY: Lightbulb,
                SOCIAL: UsersRound,
                DISCIPLINE: Sparkles
              }[name];
              return /* @__PURE__ */ jsxs("div", { className: "wellness-stat", children: [
                /* @__PURE__ */ jsx("span", { className: "wellness-mark", "aria-hidden": "true", children: /* @__PURE__ */ jsx(StatIcon, { size: 18, strokeWidth: 2 }) }),
                /* @__PURE__ */ jsxs("div", { className: "wellness-detail", children: [
                  /* @__PURE__ */ jsx("span", { children: name }),
                  /* @__PURE__ */ jsxs("b", { children: [
                    value,
                    "%"
                  ] }),
                  /* @__PURE__ */ jsx("div", { className: "wellness-track", children: /* @__PURE__ */ jsx("i", { style: { width: `${Math.min(value, 100)}%` } }) })
                ] })
              ] }, name);
            }) })
          ] }),
          /* @__PURE__ */ jsxs("section", { className: "glass quest-panel", children: [
            /* @__PURE__ */ jsxs("div", { className: "panel-head", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("span", { className: "kicker", children: "Your schedule" }),
                /* @__PURE__ */ jsxs("h2", { children: [
                  "Quests · ",
                  formatDate(selectedDate, { day: "numeric", month: "long" })
                ] })
              ] }),
              /* @__PURE__ */ jsxs("span", { className: "count", children: [
                completed.length,
                " / ",
                visibleQuests.length
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "progress", children: /* @__PURE__ */ jsx("span", { style: { width: `${visibleQuests.length ? completed.length / visibleQuests.length * 100 : 0}%` } }) }),
            /* @__PURE__ */ jsxs("div", { className: "kpis", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("span", { children: "Completed" }),
                /* @__PURE__ */ jsx("b", { children: completed.length })
              ] }),
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("span", { children: "Remaining" }),
                /* @__PURE__ */ jsx("b", { children: visibleQuests.length - completed.length })
              ] }),
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("span", { children: "Today's XP" }),
                /* @__PURE__ */ jsxs("b", { children: [
                  "+",
                  dayXp
                ] })
              ] })
            ] }),
            visibleQuests.length ? /* @__PURE__ */ jsx("ul", { className: "quest-list", children: visibleQuests.map((quest) => /* @__PURE__ */ jsxs("li", { className: `quest ${quest.completed ? "done" : ""}`, children: [
              /* @__PURE__ */ jsx(
                QuestToggle,
                {
                  quest,
                  date: selectedDate
                }
              ),
              /* @__PURE__ */ jsxs("div", { className: "quest-body", children: [
                /* @__PURE__ */ jsx("b", { children: quest.title }),
                /* @__PURE__ */ jsxs("div", { className: "quest-meta", children: [
                  /* @__PURE__ */ jsx("span", { className: "type", children: quest.type }),
                  /* @__PURE__ */ jsx("i", { children: "●" }),
                  /* @__PURE__ */ jsx("span", { children: quest.stat }),
                  quest.scheduledTime && /* @__PURE__ */ jsxs(Fragment, { children: [
                    /* @__PURE__ */ jsx("i", { children: "●" }),
                    /* @__PURE__ */ jsxs("span", { className: "quest-time", children: [
                      /* @__PURE__ */ jsx(Clock3, { size: 11, "aria-hidden": "true" }),
                      " ",
                      quest.scheduledTime
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs("span", { className: "xp", children: [
                    "+",
                    quest.xp,
                    " XP"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "quest-actions", children: [
                /* @__PURE__ */ jsx("span", { className: "status", children: quest.completed ? "Complete" : "In progress" }),
                !quest.completed && (quest.isDailyOccurrence || !(quest.completedDates ?? []).length) && /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      className: "quest-action-btn",
                      type: "button",
                      "aria-label": `Edit ${quest.title}`,
                      title: "Edit quest",
                      onClick: () => openQuestEditor(quest),
                      children: /* @__PURE__ */ jsx(Pencil, { size: 14, "aria-hidden": "true" })
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      className: "quest-action-btn is-delete",
                      type: "button",
                      "aria-label": `Delete ${quest.title}`,
                      title: "Delete quest",
                      disabled: deleteFetcher.state !== "idle",
                      onClick: () => deleteQuest(quest),
                      children: /* @__PURE__ */ jsx(Trash2, { size: 14, "aria-hidden": "true" })
                    }
                  )
                ] })
              ] })
            ] }, quest.id)) }) : /* @__PURE__ */ jsxs("div", { className: "empty-day", children: [
              /* @__PURE__ */ jsx("strong", { children: "No quests scheduled for this day." }),
              /* @__PURE__ */ jsx("span", { children: "Add a quest to get started." })
            ] }),
            /* @__PURE__ */ jsx("button", { className: "add-row", type: "button", onClick: openNewQuest, children: "+ Add a quest" })
          ] })
        ] })
      ] }),
      view === "quests" && /* @__PURE__ */ jsxs("main", { className: "page", children: [
        /* @__PURE__ */ jsx("div", { className: "page-toolbar", children: /* @__PURE__ */ jsxs("div", { className: "page-head", children: [
          /* @__PURE__ */ jsx("div", { className: "kicker", children: "Quest progress" }),
          /* @__PURE__ */ jsx("h2", { children: "Weekly and monthly recap" }),
          /* @__PURE__ */ jsx("p", { children: "Review your completed quests and active days." })
        ] }) }),
        /* @__PURE__ */ jsxs("section", { className: "glass daily-recap", children: [
          /* @__PURE__ */ jsxs("div", { className: "daily-recap-head", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { className: "kicker", children: "Selected day" }),
              /* @__PURE__ */ jsx("h2", { children: "Daily recap" }),
              /* @__PURE__ */ jsx("p", { children: formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) })
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "activity-pill", children: [
              completed.length,
              " / ",
              visibleQuests.length,
              " complete"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "daily-summary", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Quests planned" }),
              /* @__PURE__ */ jsx("b", { children: visibleQuests.length })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Quests completed" }),
              /* @__PURE__ */ jsx("b", { children: completed.length })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Completion rate" }),
              /* @__PURE__ */ jsxs("b", { children: [
                visibleQuests.length ? Math.round(completed.length / visibleQuests.length * 100) : 0,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "XP earned" }),
              /* @__PURE__ */ jsxs("b", { children: [
                "+",
                dayXp
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "daily-chart-wrap", children: [
            /* @__PURE__ */ jsxs("div", { className: "daily-chart-head", children: [
              /* @__PURE__ */ jsx("h3", { children: "XP by quest" }),
              /* @__PURE__ */ jsxs("span", { children: [
                dayXp,
                " XP total"
              ] })
            ] }),
            visibleQuests.length ? /* @__PURE__ */ jsx("ol", { className: "daily-chart", "aria-label": `XP earned per quest on ${formatDate(selectedDate)}`, children: visibleQuests.map((quest) => /* @__PURE__ */ jsxs("li", { className: `daily-chart-row${quest.completed ? " is-complete" : ""}`, children: [
              /* @__PURE__ */ jsxs("div", { className: "daily-chart-copy", children: [
                /* @__PURE__ */ jsx("span", { children: quest.title }),
                /* @__PURE__ */ jsxs("small", { children: [
                  quest.type,
                  " · ",
                  quest.stat
                ] })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "daily-chart-track", children: /* @__PURE__ */ jsx("span", { style: { width: `${Math.min(100, Math.max(0, quest.xp / 1e3 * 100))}%` } }) }),
              /* @__PURE__ */ jsxs("b", { children: [
                "+",
                quest.xp
              ] })
            ] }, quest.id)) }) : /* @__PURE__ */ jsxs("div", { className: "empty-day", children: [
              /* @__PURE__ */ jsx("strong", { children: "No quests scheduled for this day." }),
              /* @__PURE__ */ jsx("span", { children: "Add a quest to see your daily chart." })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "recap-grid", children: [
          /* @__PURE__ */ jsxs("section", { className: "glass recap-card", children: [
            /* @__PURE__ */ jsxs("div", { className: "recap-head", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("span", { className: "kicker", children: "Monday–Sunday" }),
                /* @__PURE__ */ jsx("h2", { children: "Weekly recap" })
              ] }),
              /* @__PURE__ */ jsxs("span", { className: "recap-week-range", children: [
                formatDate(weekBegin, { day: "numeric", month: "short" }),
                " – ",
                formatDate(weekEnd, { day: "numeric", month: "short" })
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "week-chart", "aria-label": "Quest completion by day this week", children: weekDays.map((day) => {
              return /* @__PURE__ */ jsxs("div", { className: `week-day${day.date === selectedDate ? " selected" : ""}`, title: `${formatDate(day.date)}: ${day.count} of ${day.total} quests completed, ${day.xp} XP`, children: [
                /* @__PURE__ */ jsx("div", { className: "week-bar", children: /* @__PURE__ */ jsx("span", { style: { height: `${day.total ? day.count / day.total * 100 : 0}%` } }) }),
                /* @__PURE__ */ jsx("b", { children: day.count }),
                /* @__PURE__ */ jsx("small", { children: formatDate(day.date, { weekday: "short" }) })
              ] }, day.date);
            }) })
          ] }),
          /* @__PURE__ */ jsxs("section", { className: "glass recap-card", children: [
            /* @__PURE__ */ jsxs("div", { className: "recap-head", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("span", { className: "kicker", children: "Monthly progress" }),
                /* @__PURE__ */ jsx("h2", { children: "Monthly recap" })
              ] }),
              /* @__PURE__ */ jsxs("span", { className: "recap-month-nav", children: [
                /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Previous month in monthly recap", onClick: () => shiftRecapMonth(-1), children: "‹" }),
                /* @__PURE__ */ jsx("b", { children: formatDate(monthBegin, { month: "long", year: "numeric" }) }),
                /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Next month in monthly recap", onClick: () => shiftRecapMonth(1), children: "›" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "month-calendar", "aria-label": `Activity calendar for ${formatDate(monthBegin, { month: "long", year: "numeric" })}`, children: [
              ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => /* @__PURE__ */ jsx("b", { className: "month-weekday", children: day }, day)),
              Array.from({ length: monthOffset }, (_, index) => /* @__PURE__ */ jsx("span", { className: "month-empty" }, `empty-${index}`)),
              monthDays.map((day) => /* @__PURE__ */ jsx(
                "button",
                {
                  className: `month-day${day.count ? " active" : ""}${day.date === today ? " today" : ""}${day.date === selectedDate ? " selected" : ""}`,
                  type: "button",
                  "aria-label": `${formatDate(day.date)}: ${day.total ? `${day.count} of ${day.total} quests completed, ${day.progress}%` : "no quests scheduled"}${day.date === today ? ", today" : ""}`,
                  title: `${formatDate(day.date)}: ${day.total ? `${day.progress}% complete, ${day.count} of ${day.total} quests` : "no quests scheduled"}, ${day.xp} XP`,
                  style: { "--day-progress": `${day.progress}%` },
                  onClick: () => selectDate(day.date),
                  children: /* @__PURE__ */ jsx("span", { className: `month-day-number${day.progress >= 60 ? " on-fill" : ""}`, children: Number(day.date.slice(-2)) })
                },
                day.date
              ))
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "recap-summary-panel", children: [
          /* @__PURE__ */ jsx("section", { className: "glass recap-summary-group", "aria-label": "Weekly recap statistics", children: /* @__PURE__ */ jsxs("div", { className: "recap-metrics", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "XP earned" }),
              /* @__PURE__ */ jsx("b", { children: weekCompleted.reduce((sum, quest) => sum + quest.xp, 0) })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Quests completed" }),
              /* @__PURE__ */ jsxs("b", { children: [
                weekCompleted.length,
                "/",
                weekOccurrences.length
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Active days" }),
              /* @__PURE__ */ jsxs("b", { children: [
                new Set(weekCompleted.map((quest) => quest.date)).size,
                "/7"
              ] })
            ] })
          ] }) }),
          /* @__PURE__ */ jsx("section", { className: "glass recap-summary-group", "aria-label": "Monthly recap statistics", children: /* @__PURE__ */ jsxs("div", { className: "recap-metrics", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "XP earned" }),
              /* @__PURE__ */ jsx("b", { children: monthCompleted.reduce((sum, quest) => sum + quest.xp, 0) })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Quests completed" }),
              /* @__PURE__ */ jsxs("b", { children: [
                monthCompleted.length,
                "/",
                monthOccurrences.length
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Active days" }),
              /* @__PURE__ */ jsxs("b", { children: [
                new Set(monthCompleted.map((quest) => quest.date)).size,
                "/",
                monthDays.length
              ] })
            ] })
          ] }) })
        ] })
      ] }),
      profileOpen && /* @__PURE__ */ jsx("div", { className: "drawer-backdrop", onMouseDown: () => setProfileOpen(false), children: /* @__PURE__ */ jsxs("aside", { className: "profile-popover glass", onMouseDown: (event) => event.stopPropagation(), children: [
        /* @__PURE__ */ jsxs("div", { className: "drawer-head", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("span", { className: "kicker", children: "Player profile" }),
            /* @__PURE__ */ jsx("h2", { children: "Edit name" })
          ] }),
          /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Close", onClick: () => setProfileOpen(false), children: "×" })
        ] }),
        /* @__PURE__ */ jsxs(
          Form,
          {
            method: "post",
            action: "/?index",
            onSubmit: (event) => {
              const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
              if (name) setProfile((current) => ({ ...current, name }));
              setProfileOpen(false);
            },
            children: [
              /* @__PURE__ */ jsx("input", { type: "hidden", name: "intent", value: "update_profile" }),
              /* @__PURE__ */ jsxs("label", { children: [
                "Name",
                /* @__PURE__ */ jsx("input", { name: "name", required: true, maxLength: "60", defaultValue: (profile == null ? void 0 : profile.name) ?? "" })
              ] }),
              /* @__PURE__ */ jsx("button", { className: "primary-btn save", type: "submit", children: "Save name" })
            ]
          }
        )
      ] }) }),
      drawer && /* @__PURE__ */ jsx("div", { className: "drawer-backdrop", onMouseDown: closeQuestDrawer, children: /* @__PURE__ */ jsxs("aside", { className: "drawer glass", onMouseDown: (event) => event.stopPropagation(), children: [
        /* @__PURE__ */ jsxs("div", { className: "drawer-head", children: [
          /* @__PURE__ */ jsx("h2", { children: editingQuest ? "Edit quest" : "New quest" }),
          /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Close", onClick: closeQuestDrawer, children: "×" })
        ] }),
        /* @__PURE__ */ jsxs(
          QuestForm,
          {
            method: "post",
            action: "/?index",
            onSubmit: editingQuest ? void 0 : validateQuestSubmission,
            children: [
              /* @__PURE__ */ jsx("input", { type: "hidden", name: "intent", value: editingQuest ? "update" : "create" }),
              editingQuest && /* @__PURE__ */ jsx("input", { type: "hidden", name: "id", value: editingQuest.id }),
              !editingQuest && /* @__PURE__ */ jsx("input", { type: "hidden", name: "scheduledFor", value: selectedDate }),
              editingQuest && /* @__PURE__ */ jsx("input", { type: "hidden", name: "date", value: editingQuest.date ?? selectedDate }),
              (editingQuest == null ? void 0 : editingQuest.isDailyOccurrence) && /* @__PURE__ */ jsx("input", { type: "hidden", name: "scheduledFor", value: editingQuest.date ?? selectedDate }),
              /* @__PURE__ */ jsxs("label", { children: [
                "Activity name",
                /* @__PURE__ */ jsx("input", { name: "title", required: true, defaultValue: (editingQuest == null ? void 0 : editingQuest.title) ?? "" })
              ] }),
              /* @__PURE__ */ jsx(QuestCategoryDropdown, { value: questCategory, onChange: setQuestCategory }),
              !editingQuest && questCategory === "DAILY" && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("input", { type: "hidden", name: "recurring", value: repeatDaily ? "true" : "false" }),
                /* @__PURE__ */ jsxs("label", { className: "option-toggle daily-repeat-option", children: [
                  /* @__PURE__ */ jsxs("span", { className: "option-toggle-copy", children: [
                    /* @__PURE__ */ jsx("b", { children: "Repeat every day" }),
                    /* @__PURE__ */ jsx("small", { children: repeatDaily ? "Today and onwards — past days stay empty." : "Only on the selected date." })
                  ] }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "checkbox",
                      "aria-label": "Repeat every day",
                      checked: repeatDaily,
                      onChange: (event) => setRepeatDaily(event.target.checked)
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { className: "option-toggle-switch", "aria-hidden": "true", children: /* @__PURE__ */ jsx("i", {}) })
                ] })
              ] }),
              (editingQuest == null ? void 0 : editingQuest.isDailyOccurrence) && /* @__PURE__ */ jsx("p", { className: "daily-occurrence-note", children: "Changes apply only to this date. Other daily occurrences stay unchanged." }),
              editingQuest && !editingQuest.isDailyOccurrence && /* @__PURE__ */ jsxs("label", { children: [
                "Scheduled date",
                /* @__PURE__ */ jsx("input", { type: "date", name: "scheduledFor", required: true, defaultValue: editingQuest.scheduledFor })
              ] }),
              /* @__PURE__ */ jsxs("label", { className: "time-field", children: [
                /* @__PURE__ */ jsxs("span", { children: [
                  "Time ",
                  /* @__PURE__ */ jsx("small", { children: "Optional" })
                ] }),
                /* @__PURE__ */ jsx("input", { type: "time", name: "scheduledTime", defaultValue: (editingQuest == null ? void 0 : editingQuest.scheduledTime) ?? "" })
              ] }),
              /* @__PURE__ */ jsxs("label", { children: [
                "XP reward ",
                /* @__PURE__ */ jsxs("output", { children: [
                  xp,
                  " XP"
                ] }),
                /* @__PURE__ */ jsx("input", { type: "range", name: "xp", min: "0", max: "1000", step: "10", value: xp, onChange: (event) => setXp(Number(event.target.value)) })
              ] }),
              /* @__PURE__ */ jsx("button", { className: "primary-btn save", type: "submit", disabled: questFormSubmitting, children: questFormSubmitting ? "Saving..." : editingQuest ? "Update quest" : "Save quest" })
            ]
          }
        ),
        (editingQuest ? (_a = editFetcher.data) == null ? void 0 : _a.error : createError) && /* @__PURE__ */ jsx("p", { className: "error", role: "alert", children: editingQuest ? editFetcher.data.error : createError })
      ] }) }),
      questToDelete && /* @__PURE__ */ jsx("div", { className: "delete-confirm-backdrop", onMouseDown: (event) => {
        if (event.target === event.currentTarget && deleteFetcher.state === "idle") {
          setQuestToDelete(null);
        }
      }, children: /* @__PURE__ */ jsxs(
        "section",
        {
          className: "delete-confirm-dialog",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "delete-quest-title",
          "aria-describedby": "delete-quest-description",
          onMouseDown: (event) => event.stopPropagation(),
          children: [
            /* @__PURE__ */ jsx("h2", { id: "delete-quest-title", children: questToDelete.isDailyOccurrence ? deleteAllDays ? "Delete this daily quest from all days?" : "Delete this day's quest?" : "Delete quest?" }),
            /* @__PURE__ */ jsx("p", { id: "delete-quest-description", children: questToDelete.isDailyOccurrence ? deleteAllDays ? `Remove "${questToDelete.title}" from every day? Days already marked complete stay in your history.` : `Remove "${questToDelete.title}" from ${formatDate(questToDelete.date)} only? Its other daily occurrences will stay.` : `Delete "${questToDelete.title}"? This action can't be undone.` }),
            questToDelete.isDailyOccurrence && /* @__PURE__ */ jsxs("label", { className: "option-toggle delete-all-option", children: [
              /* @__PURE__ */ jsxs("span", { className: "option-toggle-copy", children: [
                /* @__PURE__ */ jsx("b", { children: "Delete all days" }),
                /* @__PURE__ */ jsx("small", { children: "Days already complete are kept." })
              ] }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "checkbox",
                  "aria-label": "Delete all days",
                  checked: deleteAllDays,
                  disabled: deleteFetcher.state !== "idle",
                  onChange: (event) => setDeleteAllDays(event.target.checked)
                }
              ),
              /* @__PURE__ */ jsx("span", { className: "option-toggle-switch", "aria-hidden": "true", children: /* @__PURE__ */ jsx("i", {}) })
            ] }),
            deleteError && /* @__PURE__ */ jsx("p", { className: "error", role: "alert", children: deleteError }),
            /* @__PURE__ */ jsxs("div", { className: "delete-confirm-actions", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  className: "delete-cancel-btn",
                  disabled: deleteFetcher.state !== "idle",
                  onClick: () => setQuestToDelete(null),
                  children: "Cancel"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  className: "delete-confirm-btn",
                  disabled: deleteFetcher.state !== "idle",
                  onClick: confirmDeleteQuest,
                  children: deleteFetcher.state !== "idle" ? "Deleting..." : "Delete"
                }
              )
            ] })
          ]
        }
      ) }),
      cubeExpanded && /* @__PURE__ */ jsx(
        "div",
        {
          className: "cube-modal-backdrop",
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) setCubeExpanded(false);
          },
          children: /* @__PURE__ */ jsxs("section", { className: "cube-modal", role: "dialog", "aria-modal": "true", "aria-label": "Enlarged stats cube", children: [
            /* @__PURE__ */ jsxs("div", { className: "cube-modal-head", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("span", { className: "kicker", children: "Player cube" }),
                /* @__PURE__ */ jsx("h2", { children: "Your stats" })
              ] }),
              /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Close enlarged cube", onClick: () => setCubeExpanded(false), children: "×" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "cube-modal-stage", children: /* @__PURE__ */ jsx(StatCube, { stats, level, large: true }) }),
            /* @__PURE__ */ jsxs("div", { className: "cube-modal-footer", children: [
              /* @__PURE__ */ jsx("span", { children: "PLAYER LEVEL" }),
              /* @__PURE__ */ jsxs("b", { children: [
                "Lv ",
                String(level).padStart(2, "0")
              ] }),
              /* @__PURE__ */ jsx("div", { className: "cube-level-track", children: /* @__PURE__ */ jsx("i", { style: { width: `${levelProgress}%` } }) })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "cube-modal-hint", children: "Drag to rotate · Arrow keys to spin · Esc to close" })
          ] })
        }
      ),
      toast && /* @__PURE__ */ jsxs("div", { className: "toast-notification", role: "status", "aria-live": "polite", children: [
        /* @__PURE__ */ jsx(Check, { size: 17, "aria-hidden": "true" }),
        /* @__PURE__ */ jsx("span", { children: toast.message }),
        /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Dismiss notification", onClick: () => setToast(null), children: "×" })
      ] }, toast.id)
    ] })
  ] });
}
const route5 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action: action$1,
  default: Dashboard,
  loader: loader$1,
  meta: meta$1
}, Symbol.toStringTag, { value: "Module" }));
const links = () => [{ rel: "stylesheet", href: authStyles }];
async function loader({ request }) {
  if (await getUserId(request)) return redirect("/");
  return json({});
}
async function action({ request }) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return json({ error: "Email and password are required." }, { status: 400 });
  const user = await validateUser(email, password);
  if (!user) return json({ error: "Email or password is incorrect." }, { status: 401 });
  const headers = await createUserSession(request, user.id);
  return redirect("/", { headers });
}
function meta() {
  return [{ title: "Login - Day - 1" }];
}
function Login() {
  const actionData = useActionData();
  return /* @__PURE__ */ jsx("main", { className: "auth-page", children: /* @__PURE__ */ jsxs("section", { className: "auth-card", children: [
    /* @__PURE__ */ jsx("p", { className: "auth-brand", children: "Day - 1" }),
    /* @__PURE__ */ jsx("h1", { children: "Welcome back" }),
    /* @__PURE__ */ jsx("p", { children: "Sign in to continue your quests." }),
    (actionData == null ? void 0 : actionData.error) && /* @__PURE__ */ jsx("p", { className: "auth-error", children: actionData.error }),
    /* @__PURE__ */ jsxs(Form, { method: "post", children: [
      /* @__PURE__ */ jsxs("label", { children: [
        "Email",
        /* @__PURE__ */ jsx("input", { name: "email", type: "email", autoComplete: "email", required: true })
      ] }),
      /* @__PURE__ */ jsxs("label", { children: [
        "Password",
        /* @__PURE__ */ jsx("input", { name: "password", type: "password", autoComplete: "current-password", required: true })
      ] }),
      /* @__PURE__ */ jsx("button", { type: "submit", children: "Login" })
    ] }),
    /* @__PURE__ */ jsx(Link, { className: "auth-link", to: "/signup", children: "Create an account" })
  ] }) });
}
const route6 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  action,
  default: Login,
  links,
  loader,
  meta
}, Symbol.toStringTag, { value: "Module" }));
const serverManifest = { "entry": { "module": "/assets/entry.client-DibRZHh_.js", "imports": ["/assets/components-mycfKXn7.js"], "css": [] }, "routes": { "root": { "id": "root", "parentId": void 0, "path": "", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/root-C4M-9Fmx.js", "imports": ["/assets/components-mycfKXn7.js"], "css": [] }, "routes/favicon[.]ico": { "id": "routes/favicon[.]ico", "parentId": "root", "path": "favicon.ico", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/favicon_._ico-l0sNRNKZ.js", "imports": [], "css": [] }, "routes/favicon[.]svg": { "id": "routes/favicon[.]svg", "parentId": "root", "path": "favicon.svg", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/favicon_._svg-l0sNRNKZ.js", "imports": [], "css": [] }, "routes/logout": { "id": "routes/logout", "parentId": "root", "path": "logout", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/logout-l0sNRNKZ.js", "imports": [], "css": [] }, "routes/signup": { "id": "routes/signup", "parentId": "root", "path": "signup", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/signup-AD20tQXe.js", "imports": ["/assets/components-mycfKXn7.js", "/assets/auth-DsRs2d_u.js"], "css": [] }, "routes/_index": { "id": "routes/_index", "parentId": "root", "path": void 0, "index": true, "caseSensitive": void 0, "hasAction": true, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/_index-DSFIxSjI.js", "imports": ["/assets/components-mycfKXn7.js"], "css": [] }, "routes/login": { "id": "routes/login", "parentId": "root", "path": "login", "index": void 0, "caseSensitive": void 0, "hasAction": true, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasErrorBoundary": false, "module": "/assets/login-BlZCSmz6.js", "imports": ["/assets/components-mycfKXn7.js", "/assets/auth-DsRs2d_u.js"], "css": [] } }, "url": "/assets/manifest-e8c9d2be.js", "version": "e8c9d2be" };
const mode = "production";
const assetsBuildDirectory = "build\\client";
const basename = "/";
const future = { "v3_fetcherPersist": false, "v3_relativeSplatPath": false, "v3_throwAbortReason": false, "v3_routeConfig": false, "v3_singleFetch": false, "v3_lazyRouteDiscovery": false, "unstable_optimizeDeps": false };
const isSpaMode = false;
const publicPath = "/";
const entry = { module: entryServer };
const routes = {
  "root": {
    id: "root",
    parentId: void 0,
    path: "",
    index: void 0,
    caseSensitive: void 0,
    module: route0
  },
  "routes/favicon[.]ico": {
    id: "routes/favicon[.]ico",
    parentId: "root",
    path: "favicon.ico",
    index: void 0,
    caseSensitive: void 0,
    module: route1
  },
  "routes/favicon[.]svg": {
    id: "routes/favicon[.]svg",
    parentId: "root",
    path: "favicon.svg",
    index: void 0,
    caseSensitive: void 0,
    module: route2
  },
  "routes/logout": {
    id: "routes/logout",
    parentId: "root",
    path: "logout",
    index: void 0,
    caseSensitive: void 0,
    module: route3
  },
  "routes/signup": {
    id: "routes/signup",
    parentId: "root",
    path: "signup",
    index: void 0,
    caseSensitive: void 0,
    module: route4
  },
  "routes/_index": {
    id: "routes/_index",
    parentId: "root",
    path: void 0,
    index: true,
    caseSensitive: void 0,
    module: route5
  },
  "routes/login": {
    id: "routes/login",
    parentId: "root",
    path: "login",
    index: void 0,
    caseSensitive: void 0,
    module: route6
  }
};
export {
  serverManifest as assets,
  assetsBuildDirectory,
  basename,
  entry,
  future,
  isSpaMode,
  mode,
  publicPath,
  routes
};
