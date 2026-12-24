import { useEffect, useRef, useState } from "react";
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
import { shareVisionBoardImage } from "@/services/share";

type Props = {
  vibe: VibeCard;
  playerName: string;
  result: ReturnType<typeof useManifest>;
  answers: string[];
  quoteSeed: string;
  onBack: () => void;
  onReplay: () => void;
};

type SharePhase = "idle" | "copied" | "copied-two-lines" | "thanks" | "loading";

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
  answers,
  quoteSeed,
  onBack,
  onReplay,
}: Props) {
  const board = useRef<HTMLDivElement>(null);
  const actionLock = useRef(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [sharePhase, setSharePhase] = useState<SharePhase>("idle");
  const [secondsPassed, setSecondsPassed] = useState(0);
  const { slots, queueByQuestionCode, pending, failed } = result;
  const imagesPending = slots.slice(1).some((slot) => slot.loading);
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

  async function composeResultBoard(root: HTMLElement) {
    const currentBoard = root.querySelector<HTMLElement>(".fm-result-board");
    if (!currentBoard) throw new Error("export");
    const file = await exportBoard(
      currentBoard,
      "sanyo-vision-board-zoom.png",
      { padding: 0 },
    );
    return URL.createObjectURL(file);
  }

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

  async function act(action: "download" | "copy" | "share") {
    if (!board.current || saving || actionLock.current) return;
    actionLock.current = true;
    setSaving(true);
    setMessage("");
    /*

          <div><strong style="font-size:20px">Đang chuẩn bị Vision Board...</strong><p>Facebook sẽ được mở ngay sau khi ảnh sẵn sàng.</p></div>

    */
    try {
      const url = location.origin + location.pathname + location.search;
      if (action === "copy") {
        await navigator.clipboard.writeText(url);
        setMessage("Đã sao chép liên kết chương trình.");
        return;
      }

      if (action === "share") {
        const shareCaption =
          "Mình vừa tạo Vision Board 2027 cùng SANYO 🌿\n\n#SANYO #VisionBoard2027";
        setSharePhase("copied-two-lines");
        await copyText(VISION_BOARD_SHARE_CAPTION);
        await wait(SHARE_THANKS_DELAY_MS);
        setSharePhase("loading");
      }

      const safeName = (playerName.trim() || "vision-board").replace(
        /[<>:"/\\|?*\u0000-\u001F]/g,
        "-",
      );
      const file = await exportBoard(
        board.current,
        `${safeName} - sanyomatnifest27.png`,
      );

      if (action === "share") {
        const caption =
          "Mình vừa tạo Vision Board 2027 cùng SANYO 🌿\n\n#SANYO #VisionBoard2027";
        await copyText(VISION_BOARD_SHARE_CAPTION);
        const shareUrl = await shareVisionBoardImage(file);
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
          window.location.assign(facebookUrl.toString());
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
            : "Đã tạo ảnh PNG và gửi yêu cầu tải về máy.",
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

  const shareLabel =
    sharePhase === "idle"
      ? "SHARE LÊN TƯỜNG NHÀ\n2027 ĐẢM BẢO MƯỢT MÀ"
      : sharePhase === "thanks"
        ? "CẢM ƠN BẠN ĐÃ LAN TỎA CÙNG SANYO!"
        : "ĐANG CHUẨN BỊ VISION BOARD...";

  return (
    <section className="fm-result" aria-label="Vision Board 2027">
      <TiltCard className="fm-result-board-tilt">
        <ZoomCard
          className="fm-result-board-zoom"
          compose={composeResultBoard}
          disableMobile
        >
          <div className="fm-result-board" ref={board}>
            <img
              className="fm-result-board-image"
              src={vibeVisionBoards[vibe.id] ?? vibeVisionBoards.creative}
              alt=""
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
          </div>
        </ZoomCard>
      </TiltCard>
      <div className="fm-result-actions fm-result-actions--new">
        <CommonButton
          className="fm-result-action fm-result-action--replay"
          variant="outline"
          disabled={saving || pending || imagesPending}
          onClick={onReplay}
        >
          CHƠI LẠI
        </CommonButton>
        <CommonButton
          className="fm-result-action fm-result-action--save"
          variant="outline"
          disabled={saving || pending || imagesPending}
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
          disabled={saving || pending || imagesPending || failed}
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
            {sharePhase === "thanks"
              ? "CẢM ƠN BẠN ĐÃ LAN TỎA CÙNG SANYO!"
              : null}
            {sharePhase === "loading" ? "ĐANG CHUẨN BỊ VISION BOARD..." : null}
            {sharePhase === "copied"
              ? "ĐÃ COPY CAPTION CẢM ƠN BẠN ĐÃ LAN TỎA CÙNG SANYO!"
              : null}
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
          disabled={pending || imagesPending}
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
          disabled={pending}
          onClick={onBack}
          icon={<ArrowLeft />}
          iconPosition="start"
        >
          Xem lại
        </CommonButton>
        {failed ? (
          <CommonButton onClick={() => void result.retry()}>
            Thử lại
          </CommonButton>
        ) : (
          <>
            <CommonButton
              disabled={saving || pending}
              onClick={() => act("download")}
              icon={<Download />}
            >
              Tải về máy
            </CommonButton>
            <CommonButton
              disabled={saving || pending}
              onClick={() => act("share")}
              icon={<Share2 />}
            >
              Chia sẻ
            </CommonButton>
            <CommonButton
              variant="outline"
              onClick={() => act("copy")}
              icon={<Copy />}
            >
              Sao chép link
            </CommonButton>
          </>
        )}
        <CommonButton
          variant="outline"
          disabled={pending}
          onClick={onReplay}
          icon={<RotateCcw />}
        >
          Chơi lại
        </CommonButton>
      </div>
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
