import type { TopicAnswer } from "./vision-topics";
import type { JourneyScreenId, TopicId } from "./journey-flow";
import { z } from "zod";

export const identitySchema = z.object({
  name: z.string().trim().min(2, "Bạn ơi bí danh của bạn là gì ạa"),
  gender: z.string().min(1, "Bạn ơi, SANYO xưng hô với bạn sao nè?"),
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+84|0)[0-9]{8,10}$/, "Cho tui xin số điện thoại đi người ơi"),
});

export type Identity = {
  name: string;
  gender: string;
  phone: string;
  privacyConsent: boolean;
  marketingConsent: boolean;
  dataUsageConsent: boolean;
};

export type Session = {
  identity: Identity;
  vibe: string;
  answers: Record<string, TopicAnswer>;
  boardId: string;
  playerId?: string;
  manifestPhase?: "result";
  activeScreenId?: JourneyScreenId;
  editingTopicId?: TopicId;
};

const sessionKey = "sanyo-vision-session";

const storedSessionSchema = z.object({
  identity: z.object({
    name: z.string(),
    gender: z.string(),
    phone: z.string(),
    privacyConsent: z.boolean().default(false),
    marketingConsent: z.boolean().default(false),
    dataUsageConsent: z.boolean().default(false),
  }),
  answers: z.record(
    z.string(),
    z.union([
      z.string(),
      z.array(z.string()),
      z.object({
        destination: z.string(),
        companion: z.string(),
        highlight: z.string(),
        taste: z.string().optional(),
        memorable: z.string().optional(),
      }),
    ]),
  ),
  vibe: z.string(),
  boardId: z.string(),
  playerId: z.string().optional(),
  manifestPhase: z.literal("result").optional(),
  activeScreenId: z
    .enum([
      "home",
      "identity",
      "vibe",
      "relationships",
      "learning",
      "travel",
      "career",
      "review",
      "result",
    ])
    .optional(),
  editingTopicId: z
    .enum(["vibe", "relationships", "learning", "travel", "career"])
    .optional(),
});

export function readSession(key = sessionKey): Session | null {
  if (typeof window === "undefined") return null;

  try {
    const parsed = storedSessionSchema.safeParse(
      JSON.parse(window.sessionStorage.getItem(key) || "null"),
    );
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session, key = sessionKey) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(session));
  } catch {
    // The in-memory journey remains usable when browser storage is unavailable.
  }
}

export function createEmptySession(
  identity: Identity,
  vibe = "",
  answers: Record<string, TopicAnswer> = {},
): Session {
  const boardId =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `board-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return {
    identity,
    vibe,
    answers,
    boardId,
  };
}
