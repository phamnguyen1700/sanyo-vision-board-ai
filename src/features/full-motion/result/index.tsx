import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Copy, Download, RotateCcw, Share2 } from "lucide-react";
import { CommonButton } from "@/components/common/button";
import type { VibeCard } from "@/types/full-motion.types";
import type { useManifest } from "@/hooks/full-motion/use-manifest";
import { exportBoard } from "./export-board";
import { FullMotionResultQuestion2 } from "./components/question-2";
import { FullMotionResultQuestion3 } from "./components/question-3";
import { FullMotionResultQuestion4 } from "./components/question-4";
import { FullMotionResultQuestion5 } from "./components/question-5";
import { PlayerName } from "./components/player-name";
import { AnswerBanner } from "./components/answer-banner";
import { ResultNote } from "./components/result-note";
import { TiltCard } from "@/components/motion/tilt-card";
import { ZoomCard } from "@/components/motion/zoom-card";
import { env } from "@/config/env.config";
import { useVisionBoardArtifact } from "@/hooks/player";
import type { useHeadCutoutBatch } from "@/features/face-cutout/hooks/use-head-cutout-batch";
import { HeadImageOverlay } from "./components/head-image-overlay";

type Props = {
  vibe: VibeCard;
  playerName: string;
  result: ReturnType<typeof useManifest>;
  headExtraction: ReturnType<typeof useHeadCutoutBatch>;
  answers: string[];
  quoteSeed: string;
  onBack: () => void;
  onReplay: () => void;
  active?: boolean;
};

type SharePhase = "idle" | "copied-two-lines" | "loading";

const vibeVisionBoards: Record<string, string> = {
  creative: "/result/1/Tudo.png",
  peaceful: "/result/1/Antinh.png",
  outgoing: "/result/1/Huongngoai.png",
};

const defaultZaloOaUrl = "https://zalo.me/3279990221060310550";
const SHARE_THANKS_DELAY_MS = 1500;
const VISION_BOARD_SHARE_CAPTION =
  "Th\u1ee7 t\u1ee5c kh\u00f4ng th\u1ec3 b\u1ecf qua m\u1ed7i khi chu\u1ea9n b\u1ecb b\u01b0\u1edbc qua n\u0103m m\u1edbi:\n\n" +
  "L\u00e0m vision board g\u1eedi t\u00edn hi\u1ec7u cho v\u0169 tr\u1ee5, mong t\u01b0\u01a1ng lai s\u1eafp t\u1edbi l\u00e0m g\u00ec c\u0169ng xu\u00f4i \ud83e\udd70\n\n" +
  "C\u00f9ng SANYO m\u00e1t-nifest cho n\u0103m m\u1edbi bao cool t\u1ea1i: https://sanyomatnifest.com/\n\n" +
  "#SANYOVietnam #\u0110i\u1ec1uho\u00e0SANYO #\u0110\u00fangCool\u0110\u00fangCh\u1ea5t #SANYOMatnifest2027";

function wait(milliseconds: number) {
  return new Promise<void>((resolve) =>
    window.setTimeout(resolve, milliseconds),
  );
}

async function copyText(value: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall back to the legacy copy path below.
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  return copied;
}

export function FullMotionResult({
  vibe,
  playerName,
  result,
  headExtraction,
  answers,
  quoteSeed,
  onBack,
  onReplay,
  active = true,
}: Props) {
  const board = useRef<HTMLDivElement>(null);
  const actionLock = useRef(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [sharePhase, setSharePhase] = useState<SharePhase>("idle");
  const [secondsPassed, setSecondsPassed] = useState(0);
  const { slots, queueByQuestionCode, pending, failed } = result;
  const hasSavedBoard = Boolean(result.visionBoard?.imageUrl);
  const headFailed = !hasSavedBoard && (
    headExtraction.status === "failed" || headExtraction.status === "expired"
  );
  const missingFiles = active && !pending && !hasSavedBoard &&
    headExtraction.status === "idle" && headExtraction.files.length !== 3;
  // A failed/expired head job is terminal too. Do not use isComplete here:
  // that flag requires downloaded result images, so a failed job would keep
  // the action buttons locked forever.
  const headImagesPending = headExtraction.isSubmitting || headExtraction.isPending;
  const imagesPending = !hasSavedBoard && (
    slots.slice(1).some((slot) => slot.loading) || headImagesPending
  );
  function retryImages() {
    if (headFailed) void headExtraction.retry();
    if (failed) void result.retry();
  }
  const headStatus = (index: number) =>
    headExtraction.items.find((item) => item.index === index)?.status ??
    (headExtraction.isComplete ? "completed" : headExtraction.status);
  const displaySlots = slots.map((slot) => {
    const queueItem = queueByQuestionCode[slot.questionCode];
    return {
      ...slot,
      estimatedWaitSeconds:
        slot.estimatedWaitSeconds === null ||
        slot.estimatedWaitSeconds === undefined
          ? null
          : Math.max(0, slot.estimatedWaitSeconds - secondsPassed),
      queuePosition: queueItem?.queuePosition ?? slot.queuePosition,
    };
  });
  const zaloOaUrl = env.zaloOaUrl || defaultZaloOaUrl;
  const composeBoard = useCallback(async () => {
    const currentBoard = board.current;
    if (!currentBoard) throw new Error("export");
    return exportBoard(currentBoard, "sanyo-vision-board-2027.png", {
      padding: 0,
    });
  }, []);

  const artifact = useVisionBoardArtifact({
    playerId: result.playerId,
    existing: result.visionBoard,
    // Compose even when one source image failed so the board remains
    // downloadable with its error placeholder.
    enabled: active && !pending && !imagesPending,
    compose: composeBoard,
  });
  const artifactImageReady = artifact.imageReady;
  // Lock actions while manifest/images/artifact are still loading. Terminal
  // success and failure both unlock the actions.
  const actionDisabled = saving || pending || imagesPending || artifact.isBusy;

  useEffect(() => {
    setSecondsPassed(0);
  }, [result.playerId]);

  useEffect(() => {
    if (!imagesPending) return;
    const timer = window.setInterval(
      () => setSecondsPassed((value) => value + 1),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [imagesPending]);

  useEffect(() => {
    if (!active || artifact.isReady) return;
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [active, artifact.isReady]);

  async function getArtifactFile(filename: string) {
    if (artifact.file) {
      return new File([artifact.file], filename, { type: "image/png" });
    }
    if (!artifact.imageUrl) throw new Error("Vision Board is not ready");
    const response = await fetch(artifact.imageUrl);
    if (!response.ok)
      throw new Error(`Vision Board download failed (${response.status})`);
    return new File([await response.blob()], filename, { type: "image/png" });
  }

  async function act(action: "download" | "copy" | "share") {
    if (!board.current || saving || actionLock.current)
      return;
    actionLock.current = true;
    setSaving(true);
    setMessage("");
    /*

          <div><strong style="font-size:20px">Đang chuẩn bị Vision Board...</strong><p>Facebook sẽ được mở ngay sau khi ảnh sẵn sàng.</p></div>

    */
    try {
      if (action === "copy") {
        const url = location.origin + location.pathname + location.search;
        await navigator.clipboard.writeText(url);
        setMessage("Đã sao chép liên kết chương trình.");
        return;
      }

      const isMobile = window.matchMedia("(max-width: 720px)").matches;
      if (action === "share") {
        if (!isMobile) {
          setSharePhase("copied-two-lines");
          await copyText(VISION_BOARD_SHARE_CAPTION);
          await wait(SHARE_THANKS_DELAY_MS);
        } else {
          // Mobile Facebook turns the `quote` parameter into a quoted-share
          // post. Copy the caption instead so the user can paste it into a
          // normal post after Facebook opens.
          await copyText(VISION_BOARD_SHARE_CAPTION);
        }
        setSharePhase("loading");
      }

      // Share the public Vision Board link on every platform. Mobile native
      // file sharing drops the caption in Facebook, so do not compose/download
      // a PNG before opening the Facebook sharer.
      if (action === "share") {
        if (!artifact.shareId) throw new Error("Vision Board share is not ready");
        const shareUrl = `${env.shareBaseUrl}/${artifact.shareId}`;
        const facebookUrl = new URL("https://www.facebook.com/sharer/sharer.php");
        facebookUrl.searchParams.set("u", shareUrl);
        const facebookWindow = window.open(
          facebookUrl.toString(),
          "_blank",
          "noopener,noreferrer",
        );
        if (!facebookWindow) {
          setMessage("Khong mo duoc Facebook. Hay cho phep popup roi thu lai.");
          return;
        }
        setMessage("Da tao anh Vision Board va mo Facebook.");
        return;
      }

      const safeName = (playerName.trim() || "vision-board").replace(
        /[<>:"/\\|?*\u0000-\u001F]/g,
        "-",
      );
      const file = await getArtifactFile(`${safeName} - sanyomatnifest27.png`);

      if (false) {
        if (isMobile) {
          const files = [file];
          if (
            typeof navigator.share !== "function" ||
            !navigator.canShare?.({ files })
          ) {
            throw new Error("mobile-share-unavailable");
          }

          // Facebook's iOS share target treats the `text` field as a URL
          // preview when the caption contains our website link, and may drop
          // the shared image. Copy the caption separately and pass only the
          // PNG to the native share sheet so Facebook receives an image post.
          const copyPromise = copyText(VISION_BOARD_SHARE_CAPTION);
          await navigator.share({
            title: "SANYO Vision Board 2027",
            files,
          });
          const copied = await copyPromise;
          setMessage(
            copied
              ? "Đã sao chép nội dung. Hãy dán vào bài viết Facebook."
              : "Đã mở trình chia sẻ ảnh. Bạn có thể thêm nội dung khi đăng.",
          );
          return;
        }

        if (!artifact.shareId)
          throw new Error("Vision Board share is not ready");
        const shareUrl = `${env.shareBaseUrl}/${artifact.shareId}`;
        const facebookUrl = new URL(
          "https://www.facebook.com/sharer/sharer.php",
        );
        facebookUrl.searchParams.set("u", shareUrl);
        facebookUrl.searchParams.set("quote", VISION_BOARD_SHARE_CAPTION);
        const facebookWindow = window.open(
          facebookUrl.toString(),
          "_blank",
          "noopener,noreferrer",
        );
        if (!facebookWindow) {
          // Never navigate the current result page as a fallback. Some
          // browsers return null for a popup opened with `noopener` even
          // though the new tab was created; redirecting here would therefore
          // open Facebook twice (new tab + current tab).
          setMessage("Khong mo duoc tab Facebook. Hay cho phep popup roi thu lai.");
          return;
        }
        setMessage("Đã tạo ảnh Vision Board và mở Facebook.");
      } else {
        const objectUrl = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = objectUrl;
        const isMobile = window.matchMedia("(max-width: 720px)").matches;
        const files = [file];
        link.style.display = "none";
        document.body.appendChild(link);
        const saveFilePicker = (
          window as Window & {
            showSaveFilePicker?: (options?: {
              suggestedName?: string;
              types?: Array<{
                description?: string;
                accept: Record<string, string[]>;
              }>;
            }) => Promise<{
              createWritable: () => Promise<{
                write: (data: Blob) => Promise<void>;
                close: () => Promise<void>;
              }>;
            }>;
          }
        ).showSaveFilePicker;

        if (isMobile && saveFilePicker) {
          const handle = await saveFilePicker({
            suggestedName: file.name,
            types: [
              { description: "Ảnh PNG", accept: { "image/png": [".png"] } },
            ],
          });
          const writable = await handle.createWritable();
          await writable.write(file);
          await writable.close();
        } else if (
          isMobile &&
          typeof navigator.share === "function" &&
          navigator.canShare?.({ files })
        ) {
          await navigator.share({ title: "SANYO Vision Board 2027", files });
        } else {
          link.download = file.name;
          link.click();
        }

        link.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
        setMessage(
          isMobile
            ? "Đã lưu Vision Board vào thiết bị."
            : "Đã tạo ảnh PNG và tải về máy.",
        );
      }
    } catch (error) {
      console.error("Vision Board export failed", error);
      if (error instanceof Error && error.name === "AbortError") return;
      setMessage(
        error instanceof Error && error.message === "pending"
          ? "Hãy đợi tải đủ 5 ảnh hoặc thử lại ở khung ảnh bị lỗi."
          : "Chưa thể thực hiện thao tác này. Vui lòng thử lại.",
      );
    } finally {
      setSaving(false);
      setSharePhase("idle");
      window.setTimeout(() => {
        actionLock.current = false;
      }, 500);
    }
  }

  return (
    <section className="fm-result" aria-label="Vision Board 2027">
      <TiltCard className="fm-result-board-tilt">
        <ZoomCard className="fm-result-board-zoom" disableMobile>
          <div
            className={`fm-result-board${artifactImageReady ? " fm-result-board--composed" : ""}`}
            ref={board}
          >
            {!artifactImageReady && (
              <>
                <img
                  className="fm-result-board-image"
                  src={vibeVisionBoards[vibe.id] ?? vibeVisionBoards.creative}
                  alt=""
                />
                <HeadImageOverlay
                  className="fm-head-image-overlay--decor-1"
                  decorative
                  src={headExtraction.resultUrls[0] ?? ""}
                  status={headStatus(0)}
                />
                <HeadImageOverlay
                  className="fm-head-image-overlay--decor-2"
                  decorative
                  src={headExtraction.resultUrls[1] ?? ""}
                  status={headStatus(1)}
                />
                <HeadImageOverlay
                  className="fm-head-image-overlay--decor-3"
                  decorative
                  src={headExtraction.resultUrls[2] ?? ""}
                  status={headStatus(2)}
                />
                <FullMotionResultQuestion2 slot={displaySlots[1]} />
                <AnswerBanner
                  answer={answers[1]}
                  className="fm-result-answer-banner--q2"
                />
                <FullMotionResultQuestion3 slot={displaySlots[2]} />
                <AnswerBanner
                  answer={answers[2]}
                  className="fm-result-answer-banner--q3"
                />
                <FullMotionResultQuestion4 slot={displaySlots[3]} />
                <AnswerBanner
                  answer={answers[3]}
                  className="fm-result-answer-banner--q4"
                />
                <FullMotionResultQuestion5 slot={displaySlots[4]} />
                <AnswerBanner
                  answer={answers[4]}
                  className="fm-result-answer-banner--q5"
                />
                <PlayerName name={playerName} />
                <ResultNote vibe={vibe} seed={quoteSeed} playerName={playerName} />
              </>
            )}
            {artifactImageReady && artifact.imageUrl && (
              <img
                className="fm-result-board-composite"
                src={artifact.imageUrl}
                alt="SANYO Vision Board 2027"
                draggable={false}
              />
            )}
          </div>
        </ZoomCard>
      </TiltCard>
      <div className="fm-result-actions fm-result-actions--new">
        <CommonButton
          className="fm-result-action fm-result-action--replay"
          variant="outline"
          // Replay must remain available even when head extraction failed or
          // the result image is still unavailable.
          disabled={actionDisabled}
          onClick={onReplay}
        >
          CHƠI LẠI
        </CommonButton>
        <CommonButton
          className="fm-result-action fm-result-action--save"
          variant="outline"
          disabled={actionDisabled}
          onClick={() => act("download")}
        >
          <span>
            LƯU
            <br />
            VISION BOARD
          </span>
        </CommonButton>
        <CommonButton
          className="fm-result-action fm-result-action--share"
          variant="primary"
          disabled={actionDisabled}
          loading={sharePhase === "loading"}
          loadingText="ĐANG CHUẨN BỊ..."
          onClick={() => act("share")}
        >
          <span>
            {sharePhase === "idle" ? (
              <>
                SHARE LÊN TƯỜNG NHÀ
                <br />
                2027 ĐẢM BẢO MƯỢT MÀ
              </>
            ) : null}
            {sharePhase === "loading" ? "ĐANG CHUẨN BỊ VISION BOARD..." : null}
            {sharePhase === "copied-two-lines" ? (
              <>
                ĐÃ COPY CAPTION
                <br />
                CẢM ƠN BẠN ĐÃ LAN TỎA CÙNG SANYO!
              </>
            ) : null}
          </span>
        </CommonButton>
        <CommonButton
          className="fm-result-action fm-result-action--zalo"
          variant="outline"
          disabled={actionDisabled}
          onClick={() => {
            if (zaloOaUrl)
              window.open(zaloOaUrl, "_blank", "noopener,noreferrer");
          }}
        >
          <span>
            ĐĂNG KÝ ZALO OA
            <br />
            CẬP NHẬT TIN COOL TỪ SANYO
          </span>
        </CommonButton>
      </div>
      <div className="fm-result-actions fm-result-actions--legacy">
        <CommonButton
          variant="outline"
          onClick={onBack}
          icon={<ArrowLeft />}
          iconPosition="start"
        >
          Xem lại
        </CommonButton>
        <>
            <CommonButton
              disabled={actionDisabled}
              onClick={() => act("download")}
              icon={<Download />}
            >
              Tải về máy
            </CommonButton>
            <CommonButton
              disabled={actionDisabled}
              onClick={() => act("share")}
              icon={<Share2 />}
            >
              Chia sẻ
            </CommonButton>
            <CommonButton
              variant="outline"
              disabled={actionDisabled}
              onClick={() => act("copy")}
              icon={<Copy />}
            >
              Sao chép link
            </CommonButton>
        </>
        <CommonButton
          variant="outline"
          disabled={actionDisabled}
          onClick={onReplay}
          icon={<RotateCcw />}
        >
          Chơi lại
        </CommonButton>
      </div>
      {headFailed && (
        <p className="fm-message" role="alert">
          Chưa xử lý được ảnh chân dung.{" "}
          <button type="button" onClick={retryImages}>Thử lại</button>
        </p>
      )}
      {missingFiles && (
        <p className="fm-message" role="alert">
          Ảnh chân dung chưa được lưu.{" "}
          <button type="button" onClick={onReplay}>Chơi lại</button>
        </p>
      )}
      {artifact.isBusy && (
        <p className="fm-message" role="status">
          {artifact.status === "composing"
            ? "Đang ghép Vision Board của bạn..."
            : "Đang lưu Vision Board của bạn... Vui lòng không tải lại trang."}
        </p>
      )}
      {artifact.status === "failed" && (
        <p className="fm-message" role="alert">
          Không lưu được Vision Board. Vui lòng thử lại.
          <button type="button" onClick={artifact.retry}>
            Thử lại
          </button>
        </p>
      )}
      <p className="fm-message" role="status">
        {failed
          ? "Chưa thể mở Vision Board. Vui lòng thử lại."
          : pending
            ? "Đang chuẩn bị Vision Board."
            : message}
      </p>
    </section>
  );
}
