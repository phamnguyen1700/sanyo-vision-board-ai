import type { TopicAnswer } from "./vision-topics";
import type { FullMotionScreenId, TopicId } from "./full-motion-flow";
import { z } from "zod";

export const identitySchema = z.object({
  name: z.string().trim().min(2, "Bạn ơi bí danh của bạn là gì ạa"),
  phone: z.string().trim().regex(/^(?:\+84|0)[0-9]{8,10}$/, "Bạn ơi, nhập số điện thoại hợp lệ nhé!"),
  gender: z.string().min(1, "Bạn ơi, SANYO xưng hô với bạn sao nè?"),
});

export type Identity = {
  name: string;
  gender: string;
  phone: string;
  privacyConsent: boolean;
  dataUsageConsent: boolean;
  marketingConsent: boolean;
};

export type Session = {
  identity: Identity;
  vibe: string;
  answers: Record<string, TopicAnswer>;
  boardId: string;
  playerId?: string;
  manifestPhase?: "result";
  activeScreenId?: FullMotionScreenId;
  editingTopicId?: TopicId;
};

const sessionKey = "sanyo-vision-session";

const storedSessionSchema = z.object({
  identity: z.object({
    name: z.string(),
    gender: z.string(),
    privacyConsent: z.boolean().default(false),
    dataUsageConsent: z.boolean().default(false),
    marketingConsent: z.boolean().default(false),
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
    if (!parsed.success) return null;
    return { ...parsed.data, identity: { ...parsed.data.identity, phone: "" } };
  } catch {
    return null;
  }
}

export function saveSession(session: Session, key = sessionKey) {
  if (typeof window === "undefined") return;
  try {
    // Contact details stay in memory only. A saved draft already owns its phone.
    const identity = { ...session.identity, phone: undefined };
    window.sessionStorage.setItem(key, JSON.stringify({ ...session, identity }));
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
