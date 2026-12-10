import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { WASTE_CATEGORIES } from "@/lib/atlas";

const LITTER_SCHEMA = {
  type: "object",
  properties: {
    is_clean: { type: "boolean" },
    confidence: { type: "number" },
    items_visible: { type: "array", items: { type: "string" } },
    notes: { type: "string" },
  },
  required: ["is_clean", "notes"],
};

const CHECKOUT_POINTS = 50;
const REPORT_POINTS = 20;
const CLEAR_POINTS = 100;

async function analyseGroundPhoto(base44, photoUrl, subject) {
  return base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: `You are the litter-verification assistant for Athari, a community cleanup initiative in Al Dhafra, Abu Dhabi.
Inspect the attached photograph of ${subject}.
Decide whether the sand, ground, campsite or waterline shown is clean and free of human litter.

Treat as litter: plastic bottles and caps, cups, bags, wrappers, straws, cans, glass, cigarette butts, food packaging, charcoal or ash piles, leftover BBQ waste, abandoned fishing nets, rope and tackle, tissues, tyre-buried rubbish.
Do NOT count as litter: dry vegetation, shells, seaweed, rocks, footprints, tyre tracks, tyre marks, natural sea foam, waves, birds, shadows, sand patterns.
Judge only what is visible in this photo. If any human litter is clearly visible, is_clean must be false.
Return is_clean, a confidence between 0 and 1, items_visible (short list of any litter you can see), and notes: one or two short, practical sentences telling the volunteer what to do next.`,
    file_urls: [photoUrl],
    response_json_schema: LITTER_SCHEMA,
  });
}

async function awardPoints(base44, userId, amount) {
  const user = await base44.asServiceRole.entities.User.get(userId);
  const next = (Number(user?.green_points) || 0) + amount;
  await base44.asServiceRole.entities.User.update(userId, { green_points: next });
  return next;
}

const displayName = (user) => user?.full_name?.trim() || user?.email || "Athari member";

const KG_PER_CHECKOUT = 2.5;
const KG_PER_HOTSPOT = 6;

// Community impact counters. Reads run with the service role so the dashboard can
// show totals for the whole community without exposing other members' records.
export const getCommunityImpact = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const [cleanups, hotspotsCleared] = await Promise.all([
      base44.asServiceRole.entities.CleanCheckout.count({ status: "verified_clean" }),
      base44.asServiceRole.entities.Hotspot.count({ status: "cleared" }),
    ]);
    return {
      cleanups,
      hotspotsCleared,
      kilograms: Math.round(cleanups * KG_PER_CHECKOUT + hotspotsCleared * KG_PER_HOTSPOT),
    };
  });

export const verifyCampsiteCheckout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      spot_name: z.string().min(1).max(120),
      before_photo_url: z.string().min(1).max(2000),
      after_photo_url: z.string().min(1).max(2000),
      latitude: z.number(),
      longitude: z.number(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const verdict = await analyseGroundPhoto(
      base44,
      data.after_photo_url,
      `the campsite "${data.spot_name}"`,
    );

    if (!verdict?.is_clean) {
      return {
        verified: false,
        notes: verdict?.notes || "Litter is still visible in this photo.",
        items: Array.isArray(verdict?.items_visible) ? verdict.items_visible.slice(0, 5) : [],
        points: 0,
        totalPoints: null,
      };
    }

    await base44.asServiceRole.entities.CleanCheckout.create({
      spot_name: data.spot_name,
      user_name: displayName(context.user),
      user_email: context.user.email,
      before_photo_url: data.before_photo_url,
      after_photo_url: data.after_photo_url,
      latitude: data.latitude,
      longitude: data.longitude,
      status: "verified_clean",
      ai_notes: verdict.notes,
      points_awarded: CHECKOUT_POINTS,
      estimated_kg: 2.5,
    });

    const totalPoints = await awardPoints(base44, context.user.id, CHECKOUT_POINTS);
    return { verified: true, notes: verdict.notes, items: [], points: CHECKOUT_POINTS, totalPoints };
  });

export const reportHotspot = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      title: z.string().min(1).max(120),
      category: z.enum(WASTE_CATEGORIES),
      photo_url: z.string().min(1).max(2000),
      latitude: z.number(),
      longitude: z.number(),
      notes: z.string().max(400).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const hotspot = await base44.asServiceRole.entities.Hotspot.create({
      title: data.title,
      category: data.category,
      photo_url: data.photo_url,
      latitude: data.latitude,
      longitude: data.longitude,
      status: "needs_cleanup",
      reported_by_name: displayName(context.user),
      notes: data.notes || "",
      estimated_kg: 6,
    });
    const totalPoints = await awardPoints(base44, context.user.id, REPORT_POINTS);
    return { hotspot, points: REPORT_POINTS, totalPoints };
  });

export const clearHotspot = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      hotspot_id: z.string().min(1).max(120),
      photo_url: z.string().min(1).max(2000),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const hotspot = await base44.asServiceRole.entities.Hotspot.get(data.hotspot_id);
    if (!hotspot) return { verified: false, notes: "This hotspot no longer exists.", points: 0, totalPoints: null };
    if (hotspot.status === "cleared") {
      return { verified: false, notes: "This hotspot has already been cleared.", points: 0, totalPoints: null };
    }

    const verdict = await analyseGroundPhoto(base44, data.photo_url, `the hotspot "${hotspot.title}"`);
    if (!verdict?.is_clean) {
      return {
        verified: false,
        notes: verdict?.notes || "Litter is still visible in this photo.",
        items: Array.isArray(verdict?.items_visible) ? verdict.items_visible.slice(0, 5) : [],
        points: 0,
        totalPoints: null,
      };
    }

    await base44.asServiceRole.entities.Hotspot.update(data.hotspot_id, {
      status: "cleared",
      cleared_photo_url: data.photo_url,
      cleared_by_name: displayName(context.user),
      cleared_date: new Date().toISOString(),
      cleared_ai_notes: verdict.notes,
    });

    const totalPoints = await awardPoints(base44, context.user.id, CLEAR_POINTS);
    return { verified: true, notes: verdict.notes, items: [], points: CLEAR_POINTS, totalPoints };
  });

export const redeemReward = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ reward_id: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const reward = await base44.asServiceRole.entities.Reward.get(data.reward_id);
    if (!reward || reward.is_active === false) {
      return { ok: false, error: "This reward is no longer available." };
    }

    const user = await base44.asServiceRole.entities.User.get(context.user.id);
    const balance = Number(user?.green_points) || 0;
    if (balance < reward.cost_points) {
      return { ok: false, error: `You need ${reward.cost_points - balance} more Green Points for this reward.` };
    }

    const code = `ATH-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;
    const now = new Date();
    const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const coupon = await base44.asServiceRole.entities.Coupon.create({
      code,
      reward_id: reward.id,
      reward_name: reward.name,
      partner: reward.partner,
      cost_points: reward.cost_points,
      user_email: context.user.email,
      user_name: displayName(context.user),
      redeemed_date: now.toISOString(),
      expires_date: expires.toISOString(),
      status: "active",
    });

    const totalPoints = await awardPoints(base44, context.user.id, -reward.cost_points);
    return { ok: true, coupon, totalPoints };
  });