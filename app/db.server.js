import pg from "pg";

const { Pool } = pg;

let pool;

export function getDb() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSLMODE === "disable" ? false : undefined,
    });
  }
  return pool;
}

let schemaReadyPromise;

export async function ensureSchema() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = runEnsureSchema().catch((error) => {
      schemaReadyPromise = undefined;
      throw error;
    });
  }
  return schemaReadyPromise;
}

async function runEnsureSchema() {
  const db = getDb();
  if (!db) return false;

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
      days_off text not null default '',
      scheduled_for date not null default current_date,
      scheduled_time time,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  `);
  await db.query(
    "alter table lagoon_quests add column if not exists archived boolean not null default false",
  );
  await db.query(
    "alter table lagoon_quests add column if not exists recurring boolean not null default true",
  );
  await db.query(
    "alter table lagoon_quests add column if not exists days_off text not null default ''",
  );
  await db.query(
    "alter table lagoon_quests add column if not exists secondary_stat text",
  );
  await db.query(
    "alter table lagoon_users add column if not exists xp_defaults jsonb not null default '{}'::jsonb",
  );
  await db.query(
    "alter table lagoon_quests add column if not exists scheduled_for date not null default current_date",
  );
  await db.query(
    "alter table lagoon_quests add column if not exists user_id uuid references lagoon_users(id) on delete cascade",
  );
  await db.query(
    "alter table lagoon_quests add column if not exists scheduled_time time",
  );
  await db.query(
    "alter table lagoon_quests add column if not exists updated_at timestamptz not null default now()",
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
  await db.query(
    "alter table lagoon_quest_occurrence_overrides add column if not exists secondary_stat text",
  );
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
      "insert into lagoon_migrations(name) values('completion-history-backfill-v1') on conflict do nothing returning name",
    );
    if (migration.rowCount) {
      await client.query(`
        insert into lagoon_quest_completions(quest_id, completed_on)
        select id, current_date from lagoon_quests where completed = true
        on conflict do nothing
      `);
    }
    const keptMigration = await client.query(
      "insert into lagoon_migrations(name) values('kept-dates-backfill-v1') on conflict do nothing returning name",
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
