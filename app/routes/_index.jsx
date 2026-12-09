import { json, redirect } from "@remix-run/node";
import { Form, useActionData, useFetcher, useLoaderData } from "@remix-run/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Banknote, Brain, CalendarDays, Check, ChevronDown, Clock3, Crown, Dumbbell, Heart, Home, Lightbulb, LogOut, Minus, Pencil, Sparkles, Target, Trash2, UserRound, UsersRound } from "lucide-react";
import { ensureSchema, getDb } from "../db.server";
import { requireUserId } from "../auth.server";
import { getDonationLinks } from "../donation.config.server";

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function shiftDate(key, amount) {
  const date = new Date(`${key}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function weekStart(key) {
  const date = new Date(`${key}T12:00:00Z`);
  const day = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - day);
  return date.toISOString().slice(0, 10);
}

function weekdayIndex(key) {
  return (new Date(`${key}T12:00:00Z`).getUTCDay() + 6) % 7;
}

function parseDaysOff(value) {
  return [...new Set(String(value ?? "").split(",").filter((part) => part !== "").map(Number))]
    .filter((day) => Number.isInteger(day) && day >= 0 && day <= 6);
}

function monthStart(key) {
  return `${key.slice(0, 7)}-01`;
}

function formatDate(key, options = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" })
    .format(new Date(`${key}T12:00:00Z`));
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
      const daysOff = quest.daysOff ?? [];
      if (daysOff.length) dates = dates.filter((date) => !daysOff.includes(weekdayIndex(date)));
    } else if (quest.scheduledFor >= start && quest.scheduledFor <= end) {
      dates = [quest.scheduledFor];
    }

    // An archived daily quest keeps only the days it had reached before being
    // archived. Those days stay visible even if their completion is unchecked.
    const visibleDates = quest.archived
      ? dates.filter((date) => (quest.keptDates ?? []).includes(date))
      : dates;

    return visibleDates.flatMap((date) => {
      const override = (quest.occurrenceOverrides ?? []).find((item) => item.date === date);
      if (override?.deleted) return [];
      return [{
        ...quest,
        ...override,
        date,
        isDailyOccurrence,
        completed: (quest.completedDates ?? []).includes(date),
      }];
    });
  });
}

const statOptions = ["KNOWLEDGE", "STRENGTH", "CREATIVITY", "SOCIAL", "DISCIPLINE"];

const secondaryCategoryKeys = ["STUDY", "FITNESS", "CREATIVE", "SOCIAL", "CHALLENGE"];

const categoryFromStat = { KNOWLEDGE: "STUDY", STRENGTH: "FITNESS", CREATIVITY: "CREATIVE", SOCIAL: "SOCIAL", DISCIPLINE: "CHALLENGE" };

function secondaryStatFromCategory(value) {
  const category = String(value ?? "");
  return secondaryCategoryKeys.includes(category) ? questStatByType[category] : null;
}

function secondaryCategoryFromForm(form) {
  const category = String(form.get("secondaryCategory") ?? "");
  return secondaryCategoryKeys.includes(category) ? category : "";
}

async function dailyXpFor(db, userId, secondaryCategory) {
  let defaults = resolveXpDefaults({});
  if (db) {
    const result = await db.query("select xp_defaults from lagoon_users where id = $1", [userId]);
    defaults = resolveXpDefaults(result.rows[0]?.xp_defaults);
  }
  return dailyFixedXp + (secondaryCategory ? defaults[secondaryCategory] ?? 0 : 0);
}

const categoryDefaultXp = { STUDY: 150, FITNESS: 80, CREATIVE: 180, SOCIAL: 200, CHALLENGE: 70 };
const dailyFixedXp = 50;

function resolveXpDefaults(raw) {
  const saved = raw && typeof raw === "object" ? raw : {};
  return Object.fromEntries(
    Object.entries(categoryDefaultXp).map(([category, fallback]) => {
      const value = Number(saved[category]);
      return [category, Number.isFinite(value) ? Math.min(1000, Math.max(0, Math.round(value))) : fallback];
    }),
  );
}

const questStatByType = {
  STUDY: "KNOWLEDGE",
  FITNESS: "STRENGTH",
  CREATIVE: "CREATIVITY",
  SOCIAL: "SOCIAL",
  CHALLENGE: "DISCIPLINE",
  DAILY: "DISCIPLINE",
};

const legacySeedTitles = {
  "30 menit jalan kaki": "Take a 30-minute walk",
  "Quest harian kecil": "Complete a small daily quest",
  "Baca 1 bab buku": "Read one chapter",
  "Sapa 3 teman baru": "Reach out to three friends",
};

let memoryQuests = [];

export async function loader({ request }) {
  const userId = await requireUserId(request);
  const today = dateKey(new Date());
  const donationLinks = getDonationLinks();
  const donationUrl = donationLinks.koFi;
  const donationLocalUrl = donationLinks.trakteer;
  const db = getDb();
  let profile = { name: "Adventurer", email: "", xpDefaults: resolveXpDefaults({}) };
  if (db) {
    await ensureSchema();
    const [userResult, result, completionResult, keptResult, overrideResult] = await Promise.all([
      db.query("select name,email,xp_defaults from lagoon_users where id = $1", [userId]),
      db.query(
        `select id,title,type,stat,xp,archived,recurring,days_off,secondary_stat,scheduled_for::text as scheduled_for,
                scheduled_time::text as scheduled_time
         from lagoon_quests where user_id = $1 order by created_at asc`,
        [userId],
      ),
      db.query(
        `select c.quest_id,c.completed_on::text as completed_on
         from lagoon_quest_completions c
         join lagoon_quests q on q.id = c.quest_id
         where q.user_id = $1`,
        [userId],
      ),
      db.query(
        `select k.quest_id,k.kept_on::text as kept_on
         from lagoon_quest_kept_dates k
         join lagoon_quests q on q.id = k.quest_id
         where q.user_id = $1`,
        [userId],
      ),
      db.query(
        `select o.quest_id,o.occurrence_date::text as occurrence_date,o.is_deleted,
                o.title,o.type,o.stat,o.xp,o.scheduled_time::text as scheduled_time,o.secondary_stat
         from lagoon_quest_occurrence_overrides o
         join lagoon_quests q on q.id = o.quest_id
         where q.user_id = $1`,
        [userId],
      ),
    ]);
    profile = userResult.rows[0]
      ? { name: userResult.rows[0].name, email: userResult.rows[0].email, xpDefaults: resolveXpDefaults(userResult.rows[0].xp_defaults) }
      : profile;
    const completionDates = new Map();
    completionResult.rows.forEach(({ quest_id, completed_on }) => {
      const dates = completionDates.get(quest_id) ?? [];
      dates.push(completed_on);
      completionDates.set(quest_id, dates);
    });
    const keptDates = new Map();
    keptResult.rows.forEach(({ quest_id, kept_on }) => {
      const dates = keptDates.get(quest_id) ?? [];
      dates.push(kept_on);
      keptDates.set(quest_id, dates);
    });
    const occurrenceOverrides = new Map();
    overrideResult.rows.forEach((override) => {
      const overrides = occurrenceOverrides.get(override.quest_id) ?? [];
      overrides.push({
        date: override.occurrence_date,
        deleted: override.is_deleted,
        ...(override.is_deleted ? {} : {
          title: override.title,
          type: override.type,
          stat: override.stat,
          xp: override.xp,
          scheduledTime: override.scheduled_time?.slice(0, 5) ?? "",
        }),
        ...(override.secondary_stat ? { secondaryStat: override.secondary_stat === "-" ? null : override.secondary_stat } : {}),
      });
      occurrenceOverrides.set(override.quest_id, overrides);
    });
    return json({
      quests: result.rows.map((quest) => ({
        id: quest.id,
        title: legacySeedTitles[quest.title] ?? quest.title,
        type: quest.type,
        stat: questStatByType[quest.type] ?? (quest.stat === "FOCUS" ? "KNOWLEDGE" : quest.stat),
        xp: quest.xp,
        archived: Boolean(quest.archived),
        recurring: quest.recurring !== false,
        daysOff: parseDaysOff(quest.days_off),
        secondaryStat: quest.secondary_stat || null,
        scheduledFor: quest.scheduled_for,
        scheduledTime: quest.scheduled_time?.slice(0, 5) ?? "",
        completedDates: completionDates.get(quest.id) ?? [],
        keptDates: keptDates.get(quest.id) ?? [],
        occurrenceOverrides: occurrenceOverrides.get(quest.id) ?? [],
      })),
      database: true,
      profile,
      today,
      donationUrl,
      donationLocalUrl,
    });
  }

  return json({ quests: memoryQuests, database: Boolean(db), profile, today, donationUrl, donationLocalUrl });
}

export async function action({ request }) {
  const userId = await requireUserId(request);
  const form = await request.formData();
  const intent = form.get("intent");
  const db = getDb();
  if (db) await ensureSchema();

  if (intent === "update_xp_defaults") {
    const defaults = resolveXpDefaults(Object.fromEntries(
      Object.keys(categoryDefaultXp).map((category) => [category, form.get(category)]),
    ));
    if (db) {
      await db.query("update lagoon_users set xp_defaults = $1::jsonb, updated_at = now() where id = $2", [JSON.stringify(defaults), userId]);
    }
    return json({ ok: true, xpDefaults: defaults });
  }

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
            [id, completedOn],
          );
        } else {
          await client.query(
            "delete from lagoon_quest_completions where quest_id = $1 and completed_on = $2",
            [id, completedOn],
          );
        }
        await client.query(
          "update lagoon_quests set completed = exists(select 1 from lagoon_quest_completions where quest_id = $1 and completed_on = current_date) where id = $1",
          [id],
        );
        await client.query("commit");
      } catch (error) {
        await client.query("rollback");
        throw error;
      } finally {
        client.release();
      }
    } else {
      memoryQuests = memoryQuests.map((quest) =>
        quest.id === id
          ? {
              ...quest,
              completedDates: completed
                ? [...new Set([...(quest.completedDates ?? []), completedOn])]
                : (quest.completedDates ?? []).filter((date) => date !== completedOn),
            }
          : quest,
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
      xp: type === "DAILY" ? await dailyXpFor(db, userId, secondaryCategoryFromForm(form)) : Math.min(1000, Math.max(0, Number.isFinite(xpValue) ? xpValue : 0)),
      scheduledFor: String(form.get("scheduledFor") ?? ""),
      scheduledTime,
      secondaryStat: type === "DAILY" ? secondaryStatFromCategory(form.get("secondaryCategory")) : null,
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
          [id, userId],
        );
        if (!existing.rowCount) {
          await client.query("rollback");
          return json({ error: "The quest could not be found." }, { status: 404 });
        }
        if (type === "DAILY") {
          const base = await client.query(
            "select secondary_stat, xp from lagoon_quests where id = $1 and user_id = $2",
            [id, userId],
          );
          if ((base.rows[0]?.secondary_stat ?? null) !== quest.secondaryStat) {
            await client.query(
              `insert into lagoon_quest_occurrence_overrides
                 (quest_id,occurrence_date,is_deleted,title,type,stat,xp,scheduled_time,secondary_stat)
               select q.id, c.completed_on, false, q.title, q.type, q.stat, q.xp, q.scheduled_time, coalesce(q.secondary_stat, '-')
               from lagoon_quest_completions c
               join lagoon_quests q on q.id = c.quest_id
               where q.id = $1 and q.user_id = $2
               on conflict (quest_id, occurrence_date) do update set
                 secondary_stat = excluded.secondary_stat,
                 xp = coalesce(lagoon_quest_occurrence_overrides.xp, excluded.xp)`,
              [id, userId],
            );
            await client.query(
              "update lagoon_quests set secondary_stat = $2, xp = $3, updated_at = now() where id = $1 and user_id = $4",
              [id, quest.secondaryStat, quest.xp, userId],
            );
          }
        }
        if (existing.rows[0].type === "DAILY" && existing.rows[0].recurring) {
          const completion = await client.query(
            "select 1 from lagoon_quest_completions where quest_id = $1 and completed_on = $2 limit 1",
            [id, editingDate],
          );
          if (completion.rowCount) {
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
            [id, editingDate, quest.title, quest.type, quest.stat, quest.xp, scheduledTime || null],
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
              deleted: false,
            },
          });
        }
        const completion = await client.query(
          "select 1 from lagoon_quest_completions where quest_id = $1 limit 1",
          [id],
        );
        if (completion.rowCount) {
          await client.query("rollback");
          return json({ error: "Completed quests can't be edited." }, { status: 409 });
        }
        await client.query(
          `update lagoon_quests
           set title = $3, type = $4, stat = $5, xp = $6,
               scheduled_for = $7, scheduled_time = $8, secondary_stat = $9, updated_at = now()
           where id = $1 and user_id = $2`,
          [id, userId, quest.title, quest.type, quest.stat, quest.xp, quest.scheduledFor, scheduledTime || null, quest.secondaryStat],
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
          deleted: false,
        };
        memoryQuests = memoryQuests.map((item) => item.id === id
          ? {
            ...item,
            occurrenceOverrides: [
              ...(item.occurrenceOverrides ?? []).filter((override) => override.date !== editingDate),
              occurrenceOverride,
            ],
          }
          : item);
        return json({
          ok: true,
          occurrenceOverride: { ...occurrenceOverride, questId: id },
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
          [id, userId],
        );
        if (!existing.rowCount) {
          await client.query("rollback");
          return json({ error: "The quest could not be found." }, { status: 404 });
        }
        if (existing.rows[0].type === "DAILY" && existing.rows[0].recurring && deleteAll) {
          // Soft-delete the recurring quest: no new occurrences, but completed
          // days and their XP/stats history remain exactly as they were.
          await client.query(
            "update lagoon_quests set archived = true, updated_at = now() where id = $1 and user_id = $2",
            [id, userId],
          );
          await client.query(
            `insert into lagoon_quest_kept_dates(quest_id, kept_on)
             select quest_id, completed_on from lagoon_quest_completions where quest_id = $1
             on conflict do nothing`,
            [id],
          );
          await client.query("commit");
          return json({ ok: true, archivedId: id });
        }
        if (existing.rows[0].type === "DAILY" && existing.rows[0].recurring) {
          if (!isValidDateKey(occurrenceDate)) {
            await client.query("rollback");
            return json({ error: "The quest date is invalid." }, { status: 400 });
          }
          const completion = await client.query(
            "select 1 from lagoon_quest_completions where quest_id = $1 and completed_on = $2 limit 1",
            [id, occurrenceDate],
          );
          if (completion.rowCount) {
            await client.query("rollback");
            return json({ error: "Completed quest occurrences can't be deleted." }, { status: 409 });
          }
          await client.query(
            `insert into lagoon_quest_occurrence_overrides
               (quest_id,occurrence_date,is_deleted)
             values($1,$2,true)
             on conflict (quest_id,occurrence_date) do update set
               is_deleted = true, title = null, type = null, stat = null, xp = null, scheduled_time = null`,
            [id, occurrenceDate],
          );
          await client.query("commit");
          return json({ ok: true, deletedId: id, deletedOccurrenceDate: occurrenceDate });
        }
        const completion = await client.query(
          "select 1 from lagoon_quest_completions where quest_id = $1 limit 1",
          [id],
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
          memoryQuests = memoryQuests.map((item) => item.id === id
            ? { ...item, archived: true, keptDates: [...(item.completedDates ?? [])] }
            : item);
          return json({ ok: true, archivedId: id });
        }
        if (!isValidDateKey(occurrenceDate)) {
          return json({ error: "The quest date is invalid." }, { status: 400 });
        }
        if ((existing.completedDates ?? []).includes(occurrenceDate)) {
          return json({ error: "Completed quest occurrences can't be deleted." }, { status: 409 });
        }
        const occurrenceOverride = { date: occurrenceDate, deleted: true };
        memoryQuests = memoryQuests.map((item) => item.id === id
          ? {
            ...item,
            occurrenceOverrides: [
              ...(item.occurrenceOverrides ?? []).filter((override) => override.date !== occurrenceDate),
              occurrenceOverride,
            ],
          }
          : item);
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
    const today = dateKey(new Date());
    const scheduledTime = String(form.get("scheduledTime") ?? "").trim();
    const daysOff = type === "DAILY" && String(form.get("recurring")) !== "false"
      ? parseDaysOff(form.get("daysOff"))
      : [];
    const secondaryStat = type === "DAILY" ? secondaryStatFromCategory(form.get("secondaryCategory")) : null;
    const quest = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
      title: String(form.get("title") ?? "").trim().slice(0, 120),
      type,
      stat: questStatByType[type] ?? "DISCIPLINE",
      recurring: type === "DAILY" && String(form.get("recurring")) !== "false",
      daysOff,
      secondaryStat,
      xp: type === "DAILY" ? await dailyXpFor(db, userId, secondaryCategoryFromForm(form)) : Math.min(1000, Math.max(0, Number(form.get("xp")) || 0)),
      scheduledFor: String(form.get("scheduledFor") || today),
      scheduledTime: scheduledTime,
      completedDates: [],
    };
    if (!quest.title) return json({ error: "A quest title is required." }, { status: 400 });
    if (!questStatByType[type]) return json({ error: "The quest category is invalid." }, { status: 400 });
    if (!isValidDateKey(quest.scheduledFor)) {
      return json({ error: "The quest date is invalid." }, { status: 400 });
    }
    if (quest.scheduledFor < today) {
      return json({ error: "You can only create quests for today or later." }, { status: 400 });
    }
    if (quest.scheduledTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(quest.scheduledTime)) {
      return json({ error: "The quest time is invalid." }, { status: 400 });
    }

    if (db) {
      await db.query(
        `insert into lagoon_quests(id,user_id,title,type,stat,xp,completed,recurring,days_off,scheduled_for,scheduled_time,secondary_stat)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        [quest.id, userId, quest.title, quest.type, quest.stat, quest.xp, false, quest.recurring, quest.daysOff.join(","), quest.scheduledFor, quest.scheduledTime || null, quest.secondaryStat],
      );
    } else {
      memoryQuests = [...memoryQuests, quest];
    }
    return json({ ok: true, quest });
  }

  return redirect("/");
}

export function meta() {
  return [{ title: "Day - 1" }, { name: "description", content: "Your daily quest and progress dashboard" }];
}

const statBase = {
  KNOWLEDGE: 0,
  STRENGTH: 0,
  CREATIVITY: 0,
  SOCIAL: 0,
  DISCIPLINE: 0,
};

function wrapDegrees(value) {
  return ((value % 360) + 360) % 360;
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
        cubeRef.current.style.transform =
          `rotateX(${rotation.current.x}deg) rotateY(${rotation.current.y}deg)`;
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

    // Keep screen-space direction constant even when the cube is flipped.
    // Reversing these signs based on the current rotation is what makes the
    // controls feel inverted once the cube passes 90 degrees.
    const turnX = -dy * 0.65;
    const turnY = dx * 0.65;
    rotation.current.x = wrapDegrees(rotation.current.x + turnX);
    rotation.current.y += turnY;
    velocity.current = { x: turnX, y: turnY };
    if (activeDrag.moved > 6) suppressClick.current = true;
    if (cubeRef.current) {
      cubeRef.current.style.transform =
        `rotateX(${rotation.current.x}deg) rotateY(${rotation.current.y}deg)`;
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
      window.setTimeout(() => { suppressClick.current = false; }, 0);
    }
  }

  function handleKeyDown(event) {
    const step = event.shiftKey ? 20 : 10;
    // Match the pointer mapping so arrows always follow the visible direction.
    if (event.key === "ArrowLeft") rotation.current.y -= step;
    else if (event.key === "ArrowRight") rotation.current.y += step;
    else if (event.key === "ArrowUp") rotation.current.x = wrapDegrees(rotation.current.x + step);
    else if (event.key === "ArrowDown") rotation.current.x = wrapDegrees(rotation.current.x - step);
    else return;
    velocity.current = { x: 0, y: 0 };
    if (cubeRef.current) {
      cubeRef.current.style.transform =
        `rotateX(${rotation.current.x}deg) rotateY(${rotation.current.y}deg)`;
    }
    event.preventDefault();
  }

  return (
    <button
      className={`cube-btn${dragging ? " dragging" : ""}${large ? " is-large" : ""}`}
      type="button"
      aria-label="Rotate the stats cube with your mouse or touch. Use the arrow keys to rotate, or press Enter to enlarge the cube."
      title="Drag to rotate · Enter to enlarge"
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
      onClick={() => {
        if (!suppressClick.current && onOpen) onOpen();
      }}
    >
      <div className="cube" ref={cubeRef}>
        <div className="face f-front"><Brain aria-hidden="true" /><span>KNOWLEDGE</span><b>{stats.KNOWLEDGE}</b></div>
        <div className="face f-right"><Dumbbell aria-hidden="true" /><span>STRENGTH</span><b>{stats.STRENGTH}</b></div>
        <div className="face f-back"><Lightbulb aria-hidden="true" /><span>CREATIVITY</span><b>{stats.CREATIVITY}</b></div>
        <div className="face f-left"><UsersRound aria-hidden="true" /><span>SOCIAL</span><b>{stats.SOCIAL}</b></div>
        <div className="face f-top"><Target aria-hidden="true" /><span>DISCIPLINE</span><b>{stats.DISCIPLINE}</b></div>
        <div className="face f-bottom"><Crown aria-hidden="true" /><span>LEVEL</span><b>{String(level).padStart(2, "0")}</b></div>
      </div>
    </button>
  );
}

function QuestToggle({ quest, date }) {
  const fetcher = useFetcher();
  const isCompleted = fetcher.formData ? fetcher.formData.get("completed") === "true" : quest.completed;

  return (
    <fetcher.Form method="post" action="/?index" className="quest-form">
      <input type="hidden" name="intent" value="toggle" />
      <input type="hidden" name="id" value={quest.id} />
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="completed" value={!isCompleted} />
      <button
        type="submit"
        className="check"
        disabled={fetcher.state !== "idle"}
        aria-label={`${isCompleted ? "Mark incomplete" : "Mark complete"}: ${quest.title}`}
      >
        {isCompleted ? <Check size={16} strokeWidth={3.25} aria-hidden="true" /> : null}
      </button>
      {fetcher.data?.error && <span className="error" role="alert">{fetcher.data.error}</span>}
    </fetcher.Form>
  );
}

function DateNavigator({ date, today, onChange }) {
  return (
    <div className="date-nav" aria-label="Choose a date">
      <button
        className={`today-btn${date === today ? " is-active" : ""}`}
        type="button"
        disabled={date === today}
        aria-pressed={date === today}
        onClick={() => onChange(today)}
      >
        Today
      </button>
      <button type="button" aria-label="Previous day" onClick={() => onChange(shiftDate(date, -1))}>‹</button>
      <input
        type="date"
        aria-label="Choose date"
        value={date}
        onChange={(event) => {
          if (event.target.value) onChange(event.target.value);
        }}
      />
      <button type="button" aria-label="Next day" onClick={() => onChange(shiftDate(date, 1))}>›</button>
    </div>
  );
}

const questCategories = [
  { value: "STUDY", label: "Study", description: "Learning and new skills", Icon: Brain },
  { value: "FITNESS", label: "Fitness", description: "Movement and strength", Icon: Dumbbell },
  { value: "CREATIVE", label: "Creative", description: "Ideas and making things", Icon: Lightbulb },
  { value: "SOCIAL", label: "Social", description: "People and connection", Icon: UsersRound },
  { value: "CHALLENGE", label: "Challenge", description: "A personal test", Icon: Target },
  { value: "DAILY", label: "Daily", description: "A steady daily habit", Icon: Sparkles },
];

const secondaryCategoryOptions = [
  { value: "", label: "None", description: "Daily only", Icon: Minus },
  ...questCategories.filter((category) => secondaryCategoryKeys.includes(category.value)),
];

function QuestCategoryDropdown({ value, onChange, options = questCategories, title = "Category", name = "type", placeholder = "Choose category", emptyText = "Select a quest category" }) {
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const optionRefs = useRef([]);
  const selected = options.find((category) => category.value === value) ?? null;
  const SelectedIcon = selected?.Icon;

  function updateMenuPosition() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const maxHeight = Math.min(264, window.innerHeight - 24);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < maxHeight + 12 && rect.top > spaceBelow;
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - rect.width - 12));
    const top = openAbove
      ? Math.max(12, rect.top - maxHeight - 8)
      : Math.min(window.innerHeight - maxHeight - 12, rect.bottom + 8);
    setMenuPosition({ top, left, width: rect.width, maxHeight });
  }

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutside = (event) => {
      if (!rootRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    requestAnimationFrame(updateMenuPosition);
    const selectedIndex = options.findIndex((category) => category.value === value);
    requestAnimationFrame(() => {
      if (selectedIndex >= 0) {
        optionRefs.current[selectedIndex]?.focus();
        optionRefs.current[selectedIndex]?.scrollIntoView({ block: "nearest" });
      } else {
        optionRefs.current[0]?.focus();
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
    let nextIndex = index;
    if (event.key === "ArrowDown") nextIndex = (index + 1) % options.length;
    else if (event.key === "ArrowUp") nextIndex = (index - 1 + options.length) % options.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = options.length - 1;
    else return;
    event.preventDefault();
    optionRefs.current[nextIndex]?.focus();
    optionRefs.current[nextIndex]?.scrollIntoView({ block: "nearest" });
  }

  return (
    <div className="category-dropdown" ref={rootRef}>
      <span className="category-label" id={`${name}-label`}>{title}</span>
      <input type="hidden" name={name} value={value} />
      <button
        className={`category-trigger${open ? " is-open" : ""}`}
        type="button"
        ref={triggerRef}
        aria-labelledby={`${name}-label ${name}-value`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (!open) updateMenuPosition();
          setOpen((isOpen) => !isOpen);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className="category-icon">{SelectedIcon ? <SelectedIcon size={18} aria-hidden="true" /> : null}</span>
        <span className="category-current"><b id={`${name}-value`}>{selected?.label ?? placeholder}</b><small>{selected?.description ?? emptyText}</small></span>
        <ChevronDown className="category-chevron" size={18} aria-hidden="true" />
      </button>
      {open && menuPosition && createPortal(
        <div className="category-menu" ref={menuRef} role="listbox" aria-labelledby={`${name}-label`} style={menuPosition}>
          {options.map(({ value: categoryValue, label, description, Icon }, index) => (
            <button
              className={`category-option${categoryValue === value ? " is-selected" : ""}`}
              key={categoryValue}
              type="button"
              role="option"
              aria-selected={categoryValue === value}
              ref={(element) => { optionRefs.current[index] = element; }}
              onKeyDown={(event) => moveOptionFocus(event, index)}
              onClick={() => {
                onChange(categoryValue);
                setOpen(false);
                triggerRef.current?.focus();
              }}
            >
              <span className="category-icon"><Icon size={17} aria-hidden="true" /></span>
              <span className="category-current"><b>{label}</b><small>{description}</small></span>
              {categoryValue === value && <Check className="category-check" size={17} aria-hidden="true" />}
            </button>
          ))}
        </div>,
        rootRef.current?.closest(".app") ?? document.body,
      )}
    </div>
  );
}

export default function Dashboard() {
  const { quests: initialQuests, database, profile: initialProfile, today, donationUrl, donationLocalUrl } = useLoaderData();
  const actionData = useActionData();
  const [quests, setQuests] = useState(initialQuests);
  const [view, setView] = useState("home");
  const [selectedDate, setSelectedDate] = useState(today);
  const [newQuestDate, setNewQuestDate] = useState(today);
  const [recapDate, setRecapDate] = useState(today);
  const [drawer, setDrawer] = useState(false);
  const [editingQuest, setEditingQuest] = useState(null);
  const [editFetcherKey, setEditFetcherKey] = useState(0);
  const [questToDelete, setQuestToDelete] = useState(null);
  const [deleteAllDays, setDeleteAllDays] = useState(false);
  const [repeatDaily, setRepeatDaily] = useState(true);
  const [daysOff, setDaysOff] = useState([]);
  const [secondaryCategory, setSecondaryCategory] = useState("");
  const [xp, setXp] = useState(0);
  const [questCategory, setQuestCategory] = useState("");
  const [storageLoaded, setStorageLoaded] = useState(database);
  const [profileOpen, setProfileOpen] = useState(false);
  const [cubeExpanded, setCubeExpanded] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const [donateClosing, setDonateClosing] = useState(false);
  const [profileClosing, setProfileClosing] = useState(false);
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
      setXp(editingQuest?.xp ?? 0);
      setQuestCategory(editingQuest?.type ?? "");
      setDaysOff([]);
      setSecondaryCategory(categoryFromStat[editingQuest?.secondaryStat] ?? "");
    }
  }, [drawer, editingQuest]);

  useEffect(() => {
    if (drawer && !editingQuest) {
      setXp(questCategory === "DAILY" ? dailyFixedXp : (xpDefaults[questCategory] ?? 0));
    }
  }, [questCategory]);

  useEffect(() => {
    if (createFetcher.state !== "idle") {
      createSubmissionRef.current = true;
      return;
    }
    if (!createSubmissionRef.current) return;
    createSubmissionRef.current = false;
    if (createFetcher.data?.error) {
      setCreateError(createFetcher.data.error);
      return;
    }
    if (!createFetcher.data?.quest) return;
    setCreateError("");
    setQuests((items) => items.some((quest) => quest.id === createFetcher.data.quest.id)
      ? items
      : [...items, createFetcher.data.quest]);
    setDrawer(false);
    setEditingQuest(null);
    setToast({ id: Date.now(), message: "Quest created." });
  }, [createFetcher.state, createFetcher.data]);

  useEffect(() => {
    if (editFetcher.state !== "idle") {
      editSubmissionRef.current = true;
      return;
    }
    if (!editSubmissionRef.current) return;
    editSubmissionRef.current = false;
    if (editFetcher.data?.error) return;
    if (editFetcher.data?.occurrenceOverride) {
      const occurrenceOverride = editFetcher.data.occurrenceOverride;
      setQuests((items) => items.map((quest) => quest.id === occurrenceOverride.questId
        ? {
          ...quest,
          occurrenceOverrides: [
            ...(quest.occurrenceOverrides ?? []).filter((item) => item.date !== occurrenceOverride.date),
            occurrenceOverride,
          ],
        }
        : quest));
      setToast({ id: Date.now(), message: "Quest updated." });
    } else if (editFetcher.data?.quest) {
      setQuests((items) => items.map((quest) =>
        quest.id === editFetcher.data.quest.id
          ? { ...quest, ...editFetcher.data.quest }
          : quest,
      ));
      setToast({ id: Date.now(), message: "Quest updated." });
    } else {
      return;
    }
    setDrawer(false);
    setEditingQuest(null);
  }, [editFetcher.state, editFetcher.data]);

  useEffect(() => {
    if (deleteFetcher.state !== "idle") {
      deleteSubmissionRef.current = true;
      return;
    }
    if (!deleteSubmissionRef.current) return;
    deleteSubmissionRef.current = false;
    if (deleteFetcher.data?.error) {
      setDeleteError(deleteFetcher.data.error);
      return;
    }
    if (deleteFetcher.data?.archivedId) {
      const archivedId = deleteFetcher.data.archivedId;
      setQuests((items) => items.map((quest) => quest.id === archivedId
        ? { ...quest, archived: true }
        : quest));
      setQuestToDelete(null);
      setDeleteAllDays(false);
      setToast({ id: Date.now(), message: "Daily quest removed from all days. Completed days are kept." });
      setDeleteError("");
      return;
    }
    if (deleteFetcher.data?.deletedId && deleteFetcher.data?.deletedOccurrenceDate) {
      const { deletedId, deletedOccurrenceDate } = deleteFetcher.data;
      setQuests((items) => items.map((quest) => quest.id === deletedId
        ? {
          ...quest,
          occurrenceOverrides: [
            ...(quest.occurrenceOverrides ?? []).filter((item) => item.date !== deletedOccurrenceDate),
            { date: deletedOccurrenceDate, deleted: true },
          ],
        }
        : quest));
      setQuestToDelete(null);
      setToast({ id: Date.now(), message: "Quest deleted." });
    } else if (deleteFetcher.data?.deletedId) {
      setQuests((items) => items.filter((quest) => quest.id !== deleteFetcher.data.deletedId));
      setQuestToDelete(null);
      setToast({ id: Date.now(), message: "Quest deleted." });
    } else {
      return;
    }
    setDeleteError("");
  }, [deleteFetcher.state, deleteFetcher.data]);

  useEffect(() => {
    if (!toast) return undefined;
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
            completedDates: Array.isArray(quest.completedDates)
              ? quest.completedDates
              : quest.completed ? [scheduledFor] : [],
          };
        }));
      } catch {}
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
    if (!drawer) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [drawer]);

  useEffect(() => {
    if (!cubeExpanded) return undefined;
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

  useEffect(() => {
    if (!donateOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeDonate();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [donateOpen]);

  const visibleQuests = useMemo(
    () => getOccurrences(quests, selectedDate, selectedDate),
    [quests, selectedDate],
  );
  const completed = visibleQuests.filter((quest) => quest.completed);
  const completedHistory = quests.flatMap((quest) =>
    (quest.completedDates ?? []).map((date) => ({ ...quest, date })),
  );
  const stats = useMemo(() => {
    const next = { ...statBase };
    completedHistory.forEach((quest) => {
      next[quest.stat] = (next[quest.stat] ?? 0) + 1;
      if (quest.secondaryStat) next[quest.secondaryStat] = (next[quest.secondaryStat] ?? 0) + 1;
    });
    return next;
  }, [completedHistory]);

  const dayXp = completed.reduce((sum, quest) => sum + quest.xp, 0);
  const dailyProgressPercent = visibleQuests.length
    ? Math.round((completed.length / visibleQuests.length) * 100)
    : 0;
  const weekBegin = weekStart(selectedDate);
  const weekEnd = shiftDate(weekBegin, 6);
  const monthBegin = monthStart(recapDate);
  const nextMonth = new Date(`${monthBegin}T12:00:00Z`);
  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
  const monthEnd = shiftDate(nextMonth.toISOString().slice(0, 10), -1);
  const calendarMonthBegin = monthStart(selectedDate);
  const nextCalendarMonth = new Date(`${calendarMonthBegin}T12:00:00Z`);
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
      xp: done.reduce((sum, quest) => sum + quest.xp, 0),
    };
  });
  const monthDays = datesInRange(monthBegin, monthEnd).map((date) => {
    const dayQuests = monthOccurrences.filter((quest) => quest.date === date);
    const done = dayQuests.filter((quest) => quest.completed);
    return {
      date,
      count: done.length,
      total: dayQuests.length,
      progress: dayQuests.length ? Math.round((done.length / dayQuests.length) * 100) : 0,
      xp: done.reduce((sum, quest) => sum + quest.xp, 0),
    };
  });
  const calendarMonthDays = datesInRange(calendarMonthBegin, calendarMonthEnd).map((date) => {
    const dayQuests = calendarMonthOccurrences.filter((quest) => quest.date === date);
    const done = dayQuests.filter((quest) => quest.completed);
    return {
      date,
      count: done.length,
      total: dayQuests.length,
      progress: dayQuests.length ? Math.round((done.length / dayQuests.length) * 100) : 0,
      xp: done.reduce((sum, quest) => sum + quest.xp, 0),
    };
  });
  const monthOffset = (new Date(`${monthBegin}T12:00:00Z`).getUTCDay() + 6) % 7;
  const calendarMonthOffset = (new Date(`${calendarMonthBegin}T12:00:00Z`).getUTCDay() + 6) % 7;
  const totalXp = completedHistory.reduce((sum, quest) => sum + quest.xp, 0);
  const level = Math.floor(totalXp / 10000) + 1;
  const levelProgress = (totalXp % 10000) / 100;
  const QuestForm = editingQuest ? editFetcher.Form : createFetcher.Form;
  const xpDefaults = { ...categoryDefaultXp, ...(profile?.xpDefaults ?? {}) };
  const isDailyCategory = questCategory === "DAILY";
  const dailySecondaryXp = secondaryCategory ? (xpDefaults[secondaryCategory] ?? 0) : 0;
  const displayedXp = isDailyCategory ? dailyFixedXp + dailySecondaryXp : xp;
  const questFormSubmitting = editingQuest
    ? editFetcher.state !== "idle"
    : createFetcher.state !== "idle";
  const dateTitle = selectedDate === today
    ? "Today"
    : selectedDate === shiftDate(today, -1)
      ? "Yesterday"
      : selectedDate === shiftDate(today, 1)
        ? "Tomorrow"
        : formatDate(selectedDate, { day: "numeric", month: "long" });

  function setActiveView(next) {
    setView(next);
    history.pushState({}, "", `#${next}`);
  }

  function shiftRecapMonth(amount) {
    const date = new Date(`${monthBegin}T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + amount);
    setRecapDate(date.toISOString().slice(0, 10));
  }

  function selectDate(date) {
    setSelectedDate(date);
    setRecapDate(date);
  }

  function openNewQuest(date = selectedDate) {
    setEditingQuest(null);
    setCreateError("");
    setRepeatDaily(true);
    setNewQuestDate(date >= today ? date : today);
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

  function closeDonate() {
    if (donateClosing) return;
    setDonateClosing(true);
    setTimeout(() => {
      setDonateOpen(false);
      setDonateClosing(false);
    }, 170);
  }

  function closeProfile() {
    if (profileClosing) return;
    setProfileClosing(true);
    setTimeout(() => {
      setProfileOpen(false);
      setProfileClosing(false);
    }, 170);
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
        deleteAll: deleteAllDays ? "true" : "false",
      },
      { method: "post", action: "/?index" },
    );
  }

  function validateQuestSubmission(event) {
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim().slice(0, 120);
    if (!title) return;
    const type = String(form.get("type") ?? questCategory);
    const scheduledFor = String(form.get("scheduledFor") ?? "");
    if (!questStatByType[type] || !isValidDateKey(scheduledFor) || scheduledFor < today) {
      event.preventDefault();
      setCreateError("You can only create quests for today or later.");
      return;
    }
    setCreateError("");
  }

  return (
    <div className="app theme-arcana">
      <div className="sidebar-nav" aria-label="Main navigation">
        {[
          { id: "home", Icon: Home, label: "Home" },
          { id: "quests", Icon: CalendarDays, label: "Quests" },
        ].map(({ id, Icon, label }) => (
          <button
            key={id}
            type="button"
            className={view === id ? "active" : ""}
            aria-label={label}
            aria-current={view === id ? "page" : undefined}
            onClick={() => setActiveView(id)}
          >
            <Icon size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        ))}
        <div className="sidebar-bottom">
          <button
            className="sidebar-donate"
            type="button"
            aria-label="Donate"
            aria-expanded={donateOpen}
            title="Donate"
            onClick={() => setDonateOpen((current) => !current)}
          >
            <Heart size={18} strokeWidth={2.25} aria-hidden="true" />
          </button>
          <Form method="post" action="/logout">
            <button className="sidebar-logout" type="submit" aria-label="Log out" title="Log out">
              <LogOut size={18} strokeWidth={2.25} aria-hidden="true" />
            </button>
          </Form>
          <button className="sidebar-profile" type="button" aria-label="Edit profile" title="Profile" onClick={() => setProfileOpen(true)}>
            <UserRound size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="app-main">
        <header className="dashboard-topbar">
          <div className="dashboard-greeting">
            <img className="app-logo-dash" src="/logo2-clear.png" width="214" height="67" alt="Day - 1 logo" />
            <h1>{view === "home" ? `Hello, ${profile?.name || "Adventurer"}!` : "Quest board"}</h1>
          </div>
          <div className="dashboard-actions">
            {(view === "home" || view === "quests") && <DateNavigator date={selectedDate} today={today} onChange={selectDate} />}
            <button className="primary-btn" type="button" onClick={() => openNewQuest(today)}>+ New quest</button>
          </div>
        </header>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {[
          { id: "home", Icon: Home, label: "Home" },
          { id: "quests", Icon: CalendarDays, label: "Quests" },
        ].map(({ id, Icon, label }) => (
          <button
            key={id}
            type="button"
            className={view === id ? "active" : ""}
            aria-label={label}
            aria-current={view === id ? "page" : undefined}
            onClick={() => setActiveView(id)}
          >
            <Icon size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        ))}
        <button type="button" aria-label="Donate" onClick={() => setDonateOpen(true)}>
          <Heart size={20} strokeWidth={2} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Edit profile" onClick={() => setProfileOpen(true)}>
          <UserRound size={20} strokeWidth={2} aria-hidden="true" />
        </button>
        <Form method="post" action="/logout">
          <button type="submit" aria-label="Log out">
            <LogOut size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </Form>
      </nav>

      {view === "home" && (
        <main className="home-view dashboard-grid">
            <section className="glass activity-panel dashboard-overview">
              <div className="panel-head">
                <div><span className="kicker">{formatDate(selectedDate, { weekday: "long", month: "long", day: "numeric" })}</span><h2>Activity overview</h2></div>
                <span className={`activity-pill${dateTitle === "Today" ? " activity-today-label" : ""}`}>{dateTitle}</span>
              </div>
              <div className="overview-metrics">
                <div><span>Quests completed</span><b>{completed.length}<small> / {visibleQuests.length}</small></b></div>
                <div><span>XP earned</span><b>+{dayXp}</b></div>
                <div><span>Active days</span><b>{new Set(calendarMonthCompleted.map((quest) => quest.date)).size}<small> / {calendarMonthDays.length}</small></b></div>
              </div>
              <div className="daily-battery-wrap">
                <div className="daily-battery-label"><span>Daily quest progress</span><b>{dailyProgressPercent}%</b></div>
                <div className="daily-battery-row">
                  <div
                    className="daily-battery"
                    role="progressbar"
                    aria-label={`Quests completed on ${formatDate(selectedDate)}`}
                    aria-valuemin={0}
                    aria-valuemax={Math.max(1, visibleQuests.length)}
                    aria-valuenow={completed.length}
                    aria-valuetext={`${completed.length} of ${visibleQuests.length} quests completed`}
                  >
                    <span style={{ width: `${dailyProgressPercent}%` }} />
                  </div>
                </div>
              </div>
            </section>

            <section className="glass calendar-panel">
              <div className="panel-head">
                <div><span className="kicker">Your routine</span><h2>Active days</h2></div>
                <span className="calendar-month">
                  <b>{formatDate(calendarMonthBegin, { month: "long", year: "numeric" })}</b>
                </span>
              </div>
              <div className="month-calendar" aria-label={`Activity calendar for ${formatDate(calendarMonthBegin, { month: "long", year: "numeric" })}`}>
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <b className="month-weekday" key={day}>{day}</b>)}
                {Array.from({ length: calendarMonthOffset }, (_, index) => <span className="month-empty" key={`empty-${index}`} />)}
                {calendarMonthDays.map((day) => (
                  <button
                    className={`month-day${day.count ? " active" : ""}${day.date === today ? " today" : ""}${day.date === selectedDate ? " selected" : ""}`}
                    key={day.date}
                    type="button"
                    aria-label={`${formatDate(day.date)}: ${day.total ? `${day.count} of ${day.total} quests completed, ${day.progress}%` : "no quests scheduled"}${day.date === today ? ", today" : ""}`}
                    title={`${day.count} quests completed · ${day.xp} XP`}
                    style={{ "--day-progress": `${day.progress}%` }}
                    onClick={() => selectDate(day.date)}
                  >
                    <span className={`month-day-number${day.progress >= 60 ? " on-fill" : ""}`}>{Number(day.date.slice(-2))}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="glass cube-hero">
              <div className="cube-orbit" aria-hidden="true" />
              <div className="cube-stage">
                <StatCube stats={stats} level={level} onOpen={() => setCubeExpanded(true)} />
              </div>
              <div className="cube-hero-footer">
                <div className="cube-level"><span>PLAYER LEVEL</span><b>Lv {String(level).padStart(2, "0")}</b></div>
                <div className="cube-level-track"><span style={{ width: `${levelProgress}%` }} /></div>
              </div>
            </section>

            <div className="home-side">
              <section className="glass wellness-panel">
                <div className="panel-head">
                  <div><span className="kicker">Your progress</span><h2>Player stats</h2></div>
                </div>
                <div className="wellness-grid">
                  {Object.entries(stats).map(([name, value]) => {
                    const StatIcon = {
                      KNOWLEDGE: Brain,
                      STRENGTH: Dumbbell,
                      CREATIVITY: Lightbulb,
                      SOCIAL: UsersRound,
                      DISCIPLINE: Sparkles,
                    }[name];
                    return (
                      <div className="wellness-stat" key={name}>
                        <span className="wellness-mark" aria-hidden="true"><StatIcon size={18} strokeWidth={2} /></span>
                        <div className="wellness-detail">
                          <span>{name}</span><b>{value}%</b>
                          <div className="wellness-track"><i style={{ width: `${Math.min(value, 100)}%` }} /></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="glass quest-panel">
                <div className="panel-head">
                  <div><span className="kicker">Your schedule</span><h2>Quests · {formatDate(selectedDate, { day: "numeric", month: "long" })}</h2></div>
                  <span className="count">{completed.length} / {visibleQuests.length}</span>
                </div>
                <div className="progress"><span style={{ width: `${visibleQuests.length ? (completed.length / visibleQuests.length) * 100 : 0}%` }} /></div>
                <div className="kpis">
                  <div><span>Completed</span><b>{completed.length}</b></div>
                  <div><span>Remaining</span><b>{visibleQuests.length - completed.length}</b></div>
                  <div><span>Today's XP</span><b>+{dayXp}</b></div>
                </div>
                {visibleQuests.length ? (
                  <ul className="quest-list">
                    {visibleQuests.map((quest) => (
                      <li key={quest.id} className={`quest ${quest.completed ? "done" : ""}`}>
                        <QuestToggle
                          quest={quest}
                          date={selectedDate}
                        />
                        <div className="quest-body">
                          <b>{quest.title}</b>
                          <div className="quest-meta">
                            <span className="type">{quest.type}</span>
                            <i>●</i><span>{quest.stat}</span>
                            {quest.secondaryStat && <><i>+</i><span>{quest.secondaryStat}</span></>}
                            {quest.scheduledTime && <><i>●</i><span className="quest-time"><Clock3 size={11} aria-hidden="true" /> {quest.scheduledTime}</span></>}
                            <span className="xp">+{quest.xp} XP</span>
                          </div>
                        </div>
                        <div className="quest-actions">
                          <span className="status">{quest.completed ? "Complete" : "In progress"}</span>
                          {!quest.completed && (quest.isDailyOccurrence || !(quest.completedDates ?? []).length) && (
                            <>
                              <button
                                className="quest-action-btn"
                                type="button"
                                aria-label={`Edit ${quest.title}`}
                                title="Edit quest"
                                onClick={() => openQuestEditor(quest)}
                              >
                                <Pencil size={14} aria-hidden="true" />
                              </button>
                              <button
                                className="quest-action-btn is-delete"
                                type="button"
                                aria-label={`Delete ${quest.title}`}
                                title="Delete quest"
                                disabled={deleteFetcher.state !== "idle"}
                                onClick={() => deleteQuest(quest)}
                              >
                                <Trash2 size={14} aria-hidden="true" />
                              </button>
                            </>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="empty-day">
                    <strong>No quests</strong>
                    <span>{selectedDate < today ? "Past day" : "Add one below"}</span>
                  </div>
                )}
                {selectedDate >= today && (
                  <button className="add-row" type="button" onClick={() => openNewQuest(selectedDate)}>+ Add a quest</button>
                )}
              </section>
            </div>
        </main>
      )}

      {view === "quests" && (
        <main className="page">
          <div className="page-toolbar">
            <div className="page-head"><div className="kicker">Quest progress</div><h2>Weekly and monthly recap</h2></div>
          </div>
          <section className="glass daily-recap">
            <div className="daily-recap-head">
              <div>
                <span className="kicker">Selected day</span>
                <h2>Daily recap</h2>
                <p>{formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
              </div>
              <span className="activity-pill">{completed.length} / {visibleQuests.length} complete</span>
            </div>
            <div className="daily-summary">
              <div><span>Quests planned</span><b>{visibleQuests.length}</b></div>
              <div><span>Quests completed</span><b>{completed.length}</b></div>
              <div><span>Completion rate</span><b>{visibleQuests.length ? Math.round((completed.length / visibleQuests.length) * 100) : 0}%</b></div>
              <div><span>XP earned</span><b>+{dayXp}</b></div>
            </div>
            <div className="daily-chart-wrap">
              <div className="daily-chart-head"><h3>XP by quest</h3><span>{dayXp} XP total</span></div>
              {visibleQuests.length ? (
                <ol className="daily-chart" aria-label={`XP earned per quest on ${formatDate(selectedDate)}`}>
                  {visibleQuests.map((quest) => (
                    <li className={`daily-chart-row${quest.completed ? " is-complete" : ""}`} key={quest.id}>
                      <div className="daily-chart-copy"><span>{quest.title}</span><small>{quest.type} · {quest.stat}</small></div>
                      <div className="daily-chart-track"><span style={{ width: `${Math.min(100, Math.max(0, quest.xp / 1000 * 100))}%` }} /></div>
                      <b>+{quest.xp}</b>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="empty-day"><strong>No quests</strong></div>
              )}
            </div>
          </section>
          <div className="recap-grid">
            <section className="glass recap-card">
              <div className="recap-head">
                <div><span className="kicker">Monday–Sunday</span><h2>Weekly recap</h2></div>
                <span className="recap-week-range">{formatDate(weekBegin, { day: "numeric", month: "short" })} – {formatDate(weekEnd, { day: "numeric", month: "short" })}</span>
              </div>
              <div className="week-chart" aria-label="Quest completion by day this week">
                {weekDays.map((day) => {
                  return (
                    <div className={`week-day${day.date === selectedDate ? " selected" : ""}`} key={day.date} title={`${formatDate(day.date)}: ${day.count} of ${day.total} quests completed, ${day.xp} XP`}>
                      <div className="week-bar"><span style={{ height: `${day.total ? (day.count / day.total) * 100 : 0}%` }} /></div>
                      <b>{day.count}</b>
                      <small>{formatDate(day.date, { weekday: "short" })}</small>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="glass recap-card">
              <div className="recap-head">
                <div><span className="kicker">Monthly progress</span><h2>Monthly recap</h2></div>
                <span className="recap-month-nav">
                  <button type="button" aria-label="Previous month in monthly recap" onClick={() => shiftRecapMonth(-1)}>‹</button>
                  <b>{formatDate(monthBegin, { month: "long", year: "numeric" })}</b>
                  <button type="button" aria-label="Next month in monthly recap" onClick={() => shiftRecapMonth(1)}>›</button>
                </span>
              </div>
              <div className="month-calendar" aria-label={`Activity calendar for ${formatDate(monthBegin, { month: "long", year: "numeric" })}`}>
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <b className="month-weekday" key={day}>{day}</b>)}
                {Array.from({ length: monthOffset }, (_, index) => <span className="month-empty" key={`empty-${index}`} />)}
                {monthDays.map((day) => (
                  <button
                    className={`month-day${day.count ? " active" : ""}${day.date === today ? " today" : ""}${day.date === selectedDate ? " selected" : ""}`}
                    key={day.date}
                    type="button"
                    aria-label={`${formatDate(day.date)}: ${day.total ? `${day.count} of ${day.total} quests completed, ${day.progress}%` : "no quests scheduled"}${day.date === today ? ", today" : ""}`}
                    title={`${formatDate(day.date)}: ${day.total ? `${day.progress}% complete, ${day.count} of ${day.total} quests` : "no quests scheduled"}, ${day.xp} XP`}
                    style={{ "--day-progress": `${day.progress}%` }}
                    onClick={() => selectDate(day.date)}
                  >
                    <span className={`month-day-number${day.progress >= 60 ? " on-fill" : ""}`}>{Number(day.date.slice(-2))}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
          <div className="recap-summary-panel">
            <section className="glass recap-summary-group" aria-label="Weekly recap statistics">
              <div className="recap-metrics">
                <div><span>XP earned</span><b>{weekCompleted.reduce((sum, quest) => sum + quest.xp, 0)}</b></div>
                <div><span>Quests completed</span><b>{weekCompleted.length}/{weekOccurrences.length}</b></div>
                <div><span>Active days</span><b>{new Set(weekCompleted.map((quest) => quest.date)).size}/7</b></div>
              </div>
            </section>
            <section className="glass recap-summary-group" aria-label="Monthly recap statistics">
              <div className="recap-metrics">
                <div><span>XP earned</span><b>{monthCompleted.reduce((sum, quest) => sum + quest.xp, 0)}</b></div>
                <div><span>Quests completed</span><b>{monthCompleted.length}/{monthOccurrences.length}</b></div>
                <div><span>Active days</span><b>{new Set(monthCompleted.map((quest) => quest.date)).size}/{monthDays.length}</b></div>
              </div>
            </section>
          </div>
        </main>
      )}

      {donateOpen && (
        <>
          <div className="donate-backdrop" onMouseDown={() => closeDonate()} />
          <aside className={`donate-popover${donateClosing ? " is-closing" : ""}`} role="dialog" aria-label="Donation options" onMouseDown={(event) => event.stopPropagation()}>
            <div className="drawer-head">
              <div><h2>Donate</h2></div>
              <button type="button" aria-label="Close donation options" onClick={() => closeDonate()}>×</button>
            </div>
            <div className="donate-options">
              <a className="donate-option" href={donationUrl} target="_blank" rel="noreferrer">
                <span className="donate-option-icon"><Heart size={17} aria-hidden="true" /></span>
                <span><b>Ko-fi</b><small>PayPal / card</small></span>
              </a>
              <a className="donate-option" href={donationLocalUrl} target="_blank" rel="noreferrer">
                <span className="donate-option-icon"><Banknote size={17} aria-hidden="true" /></span>
                <span><b>Trakteer</b><small>QRIS / bank</small></span>
              </a>
            </div>
          </aside>
        </>
      )}
      {profileOpen && (
        <div className={`popover-backdrop${profileClosing ? " is-closing" : ""}`} onMouseDown={() => closeProfile()}>
          <aside className={`profile-popover glass${profileClosing ? " is-closing" : ""}`} onMouseDown={(event) => event.stopPropagation()}>
            <div className="drawer-head">
              <div><span className="kicker">Player profile</span><h2>Edit name</h2></div>
              <button type="button" aria-label="Close" onClick={() => closeProfile()}>×</button>
            </div>
            <Form
              method="post"
              action="/?index"
              onSubmit={(event) => {
                const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
                if (name) setProfile((current) => ({ ...current, name }));
                closeProfile();
              }}
            >
              <input type="hidden" name="intent" value="update_profile" />
              <label>Name<input name="name" required maxLength="60" defaultValue={profile?.name ?? ""} /></label>
              <button className="primary-btn save" type="submit">Save name</button>
            </Form>
          </aside>
        </div>
      )}

      {drawer && (
        <div className="drawer-backdrop" onMouseDown={closeQuestDrawer}>
          <aside className="drawer glass" onMouseDown={(event) => event.stopPropagation()}>
            <div className="drawer-head">
              <h2>{editingQuest ? "Edit quest" : "New quest"}</h2>
              <button type="button" aria-label="Close" onClick={closeQuestDrawer}>×</button>
            </div>
            <QuestForm
              method="post"
              action="/?index"
              onSubmit={editingQuest ? undefined : validateQuestSubmission}
            >
              <input type="hidden" name="intent" value={editingQuest ? "update" : "create"} />
              {editingQuest && <input type="hidden" name="id" value={editingQuest.id} />}
              {editingQuest && <input type="hidden" name="date" value={editingQuest.date ?? selectedDate} />}
              {editingQuest?.isDailyOccurrence && (
                <input type="hidden" name="scheduledFor" value={editingQuest.date ?? selectedDate} />
              )}
              <label>Activity name<input name="title" required defaultValue={editingQuest?.title ?? ""} /></label>
              {!editingQuest && (
                <label>Scheduled date
                  <input
                    type="date"
                    name="scheduledFor"
                    min={today}
                    value={newQuestDate}
                    required
                    onChange={(event) => setNewQuestDate(event.target.value)}
                  />
                </label>
              )}
              <QuestCategoryDropdown value={questCategory} onChange={setQuestCategory} />
              {!editingQuest && questCategory === "DAILY" && (
                <>
                  <input type="hidden" name="recurring" value={repeatDaily ? "true" : "false"} />
                  <input type="hidden" name="daysOff" value={daysOff.join(",")} />
                  <label className="option-toggle daily-repeat-option">
                    <span className="option-toggle-copy">
                      <b>Repeat every day</b>
                      <small>{repeatDaily
                        ? "Today and onwards — past days stay empty."
                        : "Only on the selected date."}</small>
                    </span>
                    <input
                      type="checkbox"
                      aria-label="Repeat every day"
                      checked={repeatDaily}
                      onChange={(event) => setRepeatDaily(event.target.checked)}
                    />
                    <span className="option-toggle-switch" aria-hidden="true"><i /></span>
                  </label>
                  {repeatDaily && (
                    <div className="days-off">
                      <div className="days-off-head">
                        <b>Days off</b>
                        <small>Skip these days.</small>
                      </div>
                      <div className="days-off-grid">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, index) => {
                          const active = daysOff.includes(index);
                          return (
                            <button
                              key={label}
                              type="button"
                              className={active ? "selected" : ""}
                              aria-pressed={active}
                              aria-label={`${label} off`}
                              onClick={() => setDaysOff((current) => active
                                ? current.filter((day) => day !== index)
                                : [...current, index].sort((a, b) => a - b))}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
              {questCategory === "DAILY" && (
                <div className="second-category">
                  <QuestCategoryDropdown
                    value={secondaryCategory}
                    onChange={setSecondaryCategory}
                    options={secondaryCategoryOptions}
                    title="Second category"
                    name="secondaryCategory"
                    placeholder="None"
                    emptyText="Optional"
                  />
                  {secondaryCategory && (
                    <p className="second-category-stat">
                      + <b>{questStatByType[secondaryCategory][0] + questStatByType[secondaryCategory].slice(1).toLowerCase()}</b>
                    </p>
                  )}
                </div>
              )}
              {editingQuest?.isDailyOccurrence && (
                <p className="daily-occurrence-note">Title, XP, and time: this day only. Category: upcoming days.</p>
              )}
              {editingQuest && !editingQuest.isDailyOccurrence && (
                <label>Scheduled date<input type="date" name="scheduledFor" required defaultValue={editingQuest.scheduledFor} /></label>
              )}
              <label className="time-field"><span>Time <small>Optional</small></span><input type="time" name="scheduledTime" defaultValue={editingQuest?.scheduledTime ?? ""} /></label>
              <div className="xp-field">
                <div className="xp-field-head"><span>XP reward</span><b>{displayedXp} XP</b></div>
                {isDailyCategory ? (
                  secondaryCategory ? (
                    <small className="xp-field-note">
                      Daily {dailyFixedXp} + {questCategories.find((category) => category.value === secondaryCategory)?.label} {dailySecondaryXp}
                    </small>
                  ) : (
                    <small className="xp-field-note">Fixed {dailyFixedXp} XP</small>
                  )
                ) : (
                  <input type="range" name="xp" min="0" max="1000" step="10" value={xp} onChange={(event) => setXp(Number(event.target.value))} />
                )}
              </div>
              <button className="primary-btn save" type="submit" disabled={questFormSubmitting}>
                {questFormSubmitting ? "Saving..." : editingQuest ? "Update quest" : "Save quest"}
              </button>
            </QuestForm>
            {(editingQuest ? editFetcher.data?.error : createError) && (
              <p className="error" role="alert">{editingQuest ? editFetcher.data.error : createError}</p>
            )}
          </aside>
        </div>
      )}
      {questToDelete && (
        <div className="delete-confirm-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && deleteFetcher.state === "idle") {
            setQuestToDelete(null);
          }
        }}>
          <section
            className="delete-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-quest-title"
            aria-describedby="delete-quest-description"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <h2 id="delete-quest-title">
              {questToDelete.isDailyOccurrence
                ? deleteAllDays ? "Delete this daily quest from all days?" : "Delete this day's quest?"
                : "Delete quest?"}
            </h2>
            <p id="delete-quest-description">
              {questToDelete.isDailyOccurrence
                ? deleteAllDays
                  ? `Remove "${questToDelete.title}" from all days?`
                  : `Remove "${questToDelete.title}" from this day?`
                : `Delete "${questToDelete.title}"?`}
            </p>
            {questToDelete.isDailyOccurrence && (
              <label className="option-toggle delete-all-option">
                <span className="option-toggle-copy">
                  <b>Delete all days</b>
                  <small>Completed days stay.</small>
                </span>
                <input
                  type="checkbox"
                  aria-label="Delete all days"
                  checked={deleteAllDays}
                  disabled={deleteFetcher.state !== "idle"}
                  onChange={(event) => setDeleteAllDays(event.target.checked)}
                />
                <span className="option-toggle-switch" aria-hidden="true"><i /></span>
              </label>
            )}
            {deleteError && <p className="error" role="alert">{deleteError}</p>}
            <div className="delete-confirm-actions">
              <button
                type="button"
                className="delete-cancel-btn"
                disabled={deleteFetcher.state !== "idle"}
                onClick={() => setQuestToDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="delete-confirm-btn"
                disabled={deleteFetcher.state !== "idle"}
                onClick={confirmDeleteQuest}
              >
                {deleteFetcher.state !== "idle" ? "Deleting..." : "Delete"}
              </button>
            </div>
          </section>
        </div>
      )}
      {cubeExpanded && (
        <div
          className="cube-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCubeExpanded(false);
          }}
        >
          <section className="cube-modal" role="dialog" aria-modal="true" aria-label="Enlarged stats cube">
            <div className="cube-modal-head">
              <div><span className="kicker">Player cube</span><h2>Your stats</h2></div>
              <button type="button" aria-label="Close enlarged cube" onClick={() => setCubeExpanded(false)}>×</button>
            </div>
            <div className="cube-modal-stage">
              <StatCube stats={stats} level={level} large />
            </div>
            <div className="cube-modal-footer">
              <span>PLAYER LEVEL</span>
              <b>Lv {String(level).padStart(2, "0")}</b>
              <div className="cube-level-track"><i style={{ width: `${levelProgress}%` }} /></div>
            </div>
            <p className="cube-modal-hint">Drag to rotate · Esc to close</p>
          </section>
        </div>
      )}
      {toast && (
        <div className="toast-notification" role="status" aria-live="polite" key={toast.id}>
          <Check size={17} aria-hidden="true" />
          <span>{toast.message}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>×</button>
        </div>
      )}
      </div>
    </div>
  );
}
