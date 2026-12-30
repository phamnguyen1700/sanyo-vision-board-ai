"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getResumeScreen, fullMotionScenes } from "@/lib/full-motion-flow";
import {
  identitySchema,
  type Identity,
  type Session,
} from "@/lib/vision-session";
import { useFullMotionStore } from "@/stores/full-motion.store";
import { CommonButton } from "@/components/common/button";
import { useUpdatePlayerProfile } from "@/hooks/player";
import type {
  useCreatePlayerDraft,
  useGenerateCustomPlayerImage,
  useUpsertPlayerAnswer,
} from "@/hooks/player";
import { env } from "@/config/env.config";
import type { useManifest, useMotionQuestions } from "@/hooks/full-motion";
import { FullMotionHome } from "../home";
import { FullMotionInfo } from "../info";
import { FullMotionQ1 } from "../q1";
import { FullMotionQuestions } from "../questions";
import { FullMotionReview } from "../review";
import { FullMotionResult } from "../result";
import { ManifestLoadingOverlay, type ManifestLoadingOverlayHandle } from "../manifest-loading/manifest-loading-overlay";
import { useHeadExtraction } from "@/hooks/head/use-head-extraction";

const anchors = [
  "top",
  "info",
  "your-vibe",
  "questions",
  "q3",
  "q4",
  "q5",
  "review",
  "result",
];

export function FullMotionFlow({
  session,
  demo,
  data,
  result,
  createDraft,
  upsertAnswer,
  generateCustomImage,
}: {
  session: Session;
  demo: boolean;
  data: ReturnType<typeof useMotionQuestions>;
  result: ReturnType<typeof useManifest>;
  createDraft: ReturnType<typeof useCreatePlayerDraft>;
  upsertAnswer: ReturnType<typeof useUpsertPlayerAnswer>;
  generateCustomImage: ReturnType<typeof useGenerateCustomPlayerImage>;
}) {
  const { update, reset } = useFullMotionStore();
  const viewport = useRef<HTMLDivElement>(null);
  const previous = useRef<number | null>(null);
  const animationFrame = useRef<number | null>(null);
  const nextLock = useRef(false);
  const persistedAnswers = useRef<Record<string, string>>({});
  const [error, setError] = useState("");
  const [moving, setMoving] = useState(false);
  const [starting, setStarting] = useState(false);
  const [manifestLoadingVisible, setManifestLoadingVisible] = useState(false);
  const headExtraction = useHeadExtraction();
  const updateProfile = useUpdatePlayerProfile();
  const manifestLoadingVideo = useRef<ManifestLoadingOverlayHandle>(null);
  const manifestStartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftPromise = useRef<Promise<string | undefined> | null>(null);
  const manifestLoadingVideoUrl = env.manifestLoadingVideoUrl;
  const manifestLoadingMobileVideoUrl = env.manifestLoadingMobileVideoUrl;
  const editing = session.editingTopicId;
  const answers: Record<string, string> = {};
  for (const [key, answer] of Object.entries(session.answers)) {
    answers[key] =
      typeof answer === "string"
        ? answer
        : Array.isArray(answer)
          ? answer[0]
          : answer.destination;
  }
  const showingRequest =
    session.activeScreenId === "result" && (result.pending || result.failed);
  const requested = showingRequest
    ? "result"
    : getResumeScreen(fullMotionScenes, session);
  const index = fullMotionScenes.findIndex((scene) => scene.id === requested);
  const page =
    !session.identity.privacyConsent && index > 1
      ? 1
      : !data.ready && index > 2
        ? 2
        : data.ready &&
            index > 2 &&
            !data.vibes.some((v) => v.id === answers.vibe)
          ? 2
          : index;
  const vibe = data.vibes.find((v) => v.id === answers.vibe);
  const vibeIndex = data.vibes.findIndex((v) => v.id === answers.vibe);
  const blocked =
    moving ||
    result.pending;
  // Draft/profile mutations run in the background while the journey moves
  // from Info to Vibe. They must only block the Info submit button; otherwise
  // a slow draft request makes the Vibe "Bật mí tiếp" button appear to do
  // nothing until the page is reloaded.
  const infoBlocked = blocked || createDraft.isPending || updateProfile.isPending || starting;

  useEffect(() => {
    const hasUnsavedHeadFiles = page === 1 && headExtraction.files.length > 0 && !headExtraction.jobId;
    if (!hasUnsavedHeadFiles) return;
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [headExtraction.files.length, headExtraction.jobId, page]);
  useEffect(() => {
    if (!manifestLoadingVisible) return;
    if (result.failed) {
      setManifestLoadingVisible(false);
    }
  }, [manifestLoadingVisible, result.failed]);

  useEffect(() => {
    return () => {
      if (manifestStartTimer.current !== null) {
        clearTimeout(manifestStartTimer.current);
      }
    };
  }, []);

  async function ensureDraft(identity?: Identity) {
    if (demo || env.disableManifestApi) return undefined;
    if (!identity && draftPromise.current) return draftPromise.current;
    if (session.playerId && !identity) return session.playerId;
    const { name, gender, phone, dataUsageConsent, marketingConsent } = identity ?? session.identity;
    const profile = { name, gender, phone, dataUsageConsent, marketingConsent };
    if (session.playerId) {
      await updateProfile.mutateAsync({ playerId: session.playerId, ...profile });
      return session.playerId;
    }
    const draft = await createDraft.mutateAsync(profile);
    update({ playerId: draft.id, manifestPhase: undefined });
    return draft.id;
  }

  async function persistAnswer(pageIndex: number, playerId: string) {
    const scene = fullMotionScenes[pageIndex];
    if (!scene.topicId) return;
    const value = answers[scene.id]?.trim();
    const question = data.ordered[pageIndex - 2];
    if (!value || !question) return;
    const persistedKey = `${playerId}:${question.code}`;
    if (persistedAnswers.current[persistedKey] === value) return;
    const configured = question.answers.find(
      (answer) => answer.value === value,
    );

    if (!configured) {
      await generateCustomImage.mutateAsync({
        playerId,
        questionCode: question.code,
        customText: value,
      });
      persistedAnswers.current[persistedKey] = value;
      return;
    }

    await upsertAnswer.mutateAsync({
      playerId,
      questionCode: question.code,
      values: [configured.value],
    });
    persistedAnswers.current[persistedKey] = value;
  }

  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const instant =
      previous.current === null ||
      Math.abs(previous.current - page) > 1 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    previous.current = page;
    const target = () => page * el.clientHeight;
    const stopAnimation = () => {
      if (animationFrame.current !== null)
        cancelAnimationFrame(animationFrame.current);
      animationFrame.current = null;
    };
    const align = () => {
      stopAnimation();
      el.scrollTop = target();
    };
    const resize = new ResizeObserver(() => {
      if (el.clientHeight !== height) {
        height = el.clientHeight;
        align();
      }
    });
    let height = el.clientHeight;
    resize.observe(el);
    if (location.hash !== "#" + anchors[page])
      history.replaceState(history.state, "", "#" + anchors[page]);
    if (instant) {
      align();
    } else {
      const start = el.scrollTop;
      const destination = target();
      const distance = destination - start;
      const startedAt = performance.now();
      const duration = 620;
      const animate = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.scrollTop = start + distance * eased;
        if (progress < 1)
          animationFrame.current = requestAnimationFrame(animate);
        else animationFrame.current = null;
      };
      stopAnimation();
      animationFrame.current = requestAnimationFrame(animate);
    }
    setMoving(!instant);
    const timer = setTimeout(() => setMoving(false), 600);
    return () => {
      resize.disconnect();
      clearTimeout(timer);
      stopAnimation();
    };
  }, [page]);

  function go(target: number, edit = false) {
    if (blocked || !fullMotionScenes[target]) return;
    setError("");
    update({
      activeScreenId: fullMotionScenes[target].id,
      editingTopicId: edit ? fullMotionScenes[target].topicId : undefined,
      manifestPhase: undefined,
    });
  }

  function changeIdentity(patch: Partial<Identity>) {
    setError("");
    update({ identity: { ...session.identity, ...patch } });
  }

  function answer(id: string, value: string) {
    setError("");
    update({
      answers: { ...session.answers, [id]: value },
      vibe: id === "vibe" ? value : session.vibe,
    });
  }

  function legacyNext() {
    if (blocked || page >= 7) return;
    if (page === 1) {
      const parsed = identitySchema.safeParse(session.identity);
      if (!parsed.success) return setError(parsed.error.issues[0].message);
      if (!session.identity.privacyConsent)
        return setError("Vui lòng đồng ý với Thông báo Quyền riêng tư.");
      update({
        identity: { ...session.identity, ...parsed.data },
        editingTopicId: undefined,
      });
    }
    if (page >= 2) {
      const value = answers[fullMotionScenes[page].id]?.trim();
      if (!data.ready || !value || (page === 2 && !vibe)) return;
      if (value.length > 2000)
        return setError("Câu trả lời tối đa 2.000 ký tự.");
    }
    go(editing ? 7 : page + 1);
  }

  async function next() {
    if (blocked || nextLock.current || page >= 7) return;
    let validatedIdentity = session.identity;
    if (page === 1) {
      const parsed = identitySchema.safeParse(session.identity);
      if (!parsed.success) return setError(parsed.error.issues[0].message);
      if (!session.identity.privacyConsent)
        return setError("Bạn ơi nhớ đọc các điều lưu ý của SANYO nhen");
      validatedIdentity = { ...session.identity, ...parsed.data };
      update({ identity: { ...session.identity, ...parsed.data } });
    }
    if (page >= 2) {
      const value = answers[fullMotionScenes[page].id]?.trim();
      if (!data.ready || !value || (page === 2 && !vibe)) return;
      if (value.length > 2000)
        return setError("Câu trả lời tối đa 2.000 ký tự.");
    }
    nextLock.current = true;
    if (page === 1) setStarting(true);
    try {
      if (page === 1) {
        if (headExtraction.files.length !== 3) {
          setError("Bạn ơi, hãy chọn ảnh chân dung trước khi bắt đầu nhé.");
          return;
        }
        // Queue head extraction without holding the user on Info. The hook
        // keeps polling in the background while the journey continues.
        const selectedGender = validatedIdentity.gender === "Nam"
          ? "male"
          : validatedIdentity.gender === "Khác"
            ? "other"
            : "female";
        void headExtraction.submit(selectedGender);
        // Do not keep the user on the Start button while the draft request
        // completes. Reuse the same promise when the first answer is saved.
        draftPromise.current = ensureDraft(validatedIdentity);
        void draftPromise.current.catch(() => undefined);
        go(editing ? 7 : page + 1);
        return;
      } else if (page >= 2) {
        // Do not hold navigation on a slow draft/answer request. The draft
        // promise is shared and the answer is persisted in the background;
        // finalization re-syncs every answer before creating the manifest.
        void (async () => {
          try {
            const playerId = await ensureDraft();
            if (playerId) await persistAnswer(page, playerId);
          } catch {
            setError("Chua luu duoc cau tra loi. Ban co the thu lai o buoc cuoi.");
          }
        })();
      }
      go(editing ? 7 : page + 1);
    } catch {
      setError(page === 1
        ? "Chưa lưu được thông tin. Bạn thử lại nhé!"
        : "Chưa lưu được câu trả lời. Bạn thử lại nhé!");
    } finally {
      setStarting(false);
      nextLock.current = false;
    }
  }

  function back() {
    if (editing && data.ready && page >= 2) {
      if (!answers[editing]?.trim())
        return setError("Hãy chọn câu trả lời trước khi quay lại.");
      go(7);
    } else go(page - 1);
  }

  function manifest() {
    if (blocked) return;
    setManifestLoadingVisible(true);
    if (manifestStartTimer.current !== null) {
      clearTimeout(manifestStartTimer.current);
    }
    manifestStartTimer.current = setTimeout(() => {
      manifestStartTimer.current = null;
      void result.manifest();
    }, 1200);
  }

  return (
    <>
    <div
      className="fm-viewport"
      ref={viewport}
      tabIndex={0}
      aria-label="SANYO Vision Board"
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (
          ["ArrowDown", "PageDown", "ArrowUp", "PageUp"].includes(event.key)
        ) {
          event.preventDefault();
          if (event.key.endsWith("Down")) next();
          else back();
        }
      }}
    >
      <div className="fm-screen" id="top" inert={page !== 0}>
        <div className="fm-grid">
          <FullMotionHome active={page === 0} />
        </div>
      </div>
      <div className="fm-screen" id="info" inert={page !== 1}>
        <div className="fm-grid">
          <FullMotionInfo
            active={page === 1}
            identity={session.identity}
            onChange={changeIdentity}
            onNext={next}
            onBack={back}
            onError={setError}
            error={error}
            headImages={headExtraction.files}
            onHeadImagesChange={headExtraction.selectFiles}
            blocked={infoBlocked}
            starting={starting}
          />
        </div>
      </div>
      <div className="fm-screen" id="your-vibe" inert={page !== 2}>
        <div className="fm-grid">
          {data.ready ? (
            <FullMotionQ1
              active={page === 2}
              vibes={data.vibes}
              vibe={vibe?.id ?? ""}
              onVibe={(value) => answer("vibe", value)}
              onNext={next}
              editing={!!editing}
            />
          ) : (
            <div className="fm-result-actions" role="status">
              {data.loading ? "Đang tải câu hỏi…" : "Chưa tải được bộ câu hỏi."}
              <CommonButton variant="outline" onClick={back}>
                Quay lại
              </CommonButton>
              <CommonButton
                disabled={data.loading}
                onClick={() => void data.retry()}
              >
                Thử lại
              </CommonButton>
            </div>
          )}
        </div>
      </div>
      <FullMotionQuestions
        key={String(data.ready)}
        questions={data.questions}
        answers={answers}
        questionsConfig={data.ordered}
        editing={!!editing}
        onAnswer={answer}
        onNext={next}
        onBack={back}
        inactive={page < 3 || page > 6}
        error={error}
      />
      <div className="fm-screen" id="review" inert={page !== 7}>
        <div className="fm-grid">
          <FullMotionReview
            active={page === 7}
            vibe={vibe}
            vibeIndex={vibeIndex}
            answers={answers}
            questions={data.questions}
            onBack={back}
            onManifest={() => {
              manifest();
            }}
          />
        </div>
      </div>
      <div className="fm-screen" id="result" inert={page !== 8}>
        <div className="fm-grid">
          {vibe && (page === 8 || session.playerId) && (
            <FullMotionResult
              active={page === 8}
              vibe={vibe}
              playerName={session.identity.name}
              result={result}
              headExtraction={headExtraction}
              quoteSeed={session.boardId}
              answers={[
                vibe.note,
                ...data.questions.map((question) => {
                  const selected = answers[question.id];
                  const option = question.answers.find(
                    (item) => item.id === selected,
                  );
                  return option?.label ?? selected ?? "";
                }),
              ]}
              onBack={back}
              onReplay={() => {
                headExtraction.reset();
                reset();
              }}
            />
          )}
          <footer className="fm-footer">
            <img src="/sanyo-logo.png" alt="SANYO" />
            <span>STAY COOL. LIVE BOLD.</span>
            <span>© 2027 SANYO</span>
          </footer>
        </div>
      </div>
    </div>
      <ManifestLoadingOverlay
        ref={manifestLoadingVideo}
        visible={manifestLoadingVisible}
          desktopVideoUrl={manifestLoadingVideoUrl}
          mobileVideoUrl={manifestLoadingMobileVideoUrl}
        onEnded={() => setManifestLoadingVisible(false)}
      />
    </>
  );
}
