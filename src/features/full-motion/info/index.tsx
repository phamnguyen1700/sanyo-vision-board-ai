"use client";

import type { Identity } from "@/lib/vision-session";
import { identitySchema } from "@/lib/vision-session";
import { useEffect, useRef, useState } from "react";
import { CommonButton } from "@/components/common/button";
import { FullMotionInfoForm } from "./components/full-motion-info-form";
import { FullMotionInfoHeading } from "./components/full-motion-info-heading";
import { FullMotionInfoPolicySelect } from "./components/full-motion-info-policy-select";
import { HeadImageInput } from "./components/head-image-input";

type Props = {
  active?: boolean;
  identity: Identity;
  onChange: (patch: Partial<Identity>) => void;
  onNext: () => void;
  onBack: () => void;
  onError: (message: string) => void;
  error: string;
  headImages: File[];
  onHeadImagesChange: (files: File[]) => void;
  blocked?: boolean;
  starting?: boolean;
};

const identityErrorMessages: Record<string, string> = {
  name: "Bạn ơi, bí danh của bạn là gì ạ?",
  phone: "Cho tui xin số điện thoại đi người ơi ~~",
  gender: "Bạn ơi, SANYO xưng hô với bạn sao nè?",
};

export function FullMotionInfo({
  active = false,
  identity,
  onChange,
  onNext,
  onBack,
  onError,
  error,
  headImages,
  onHeadImagesChange,
  blocked = false,
  starting = false,
}: Props) {
  const carousel = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const wasActive = useRef(active);
  const [entryPhase, setEntryPhase] = useState<"hidden" | "entering" | "idle">(
    active ? "entering" : "hidden",
  );

  useEffect(() => {
    if (!active) {
      wasActive.current = false;
      setEntryPhase("hidden");
      return;
    }

    if (!wasActive.current) setEntryPhase("entering");
    wasActive.current = true;

    const timer = window.setTimeout(() => setEntryPhase("idle"), 1750);
    return () => window.clearTimeout(timer);
  }, [active]);

  function showSlide(index: number) {
    const track = carousel.current;
    const target = index;
    if (track)
      track.scrollTo({ left: target * track.clientWidth, behavior: "smooth" });
  }

  function validateIdentityFields() {
    const parsed = identitySchema.safeParse(identity);
    if (parsed.success) return true;

    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    return field;
  }

  function getIdentityError() {
    const result = validateIdentityFields();
    if (result === true) return "";
    return (
      identityErrorMessages[result] ??
      "Bạn ơi, mình điền đủ thông tin trước nhé."
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (blocked) return;

    const isMobile = window.matchMedia("(max-width: 720px)").matches;
    if (!isMobile) {
      if (slide === 0) {
        const validationError = getIdentityError();
        if (validationError) {
          onError(validationError);
          return;
        }
        onError("");
        showSlide(1);
        return;
      }
      if (headImages.length !== 3) {
        onError("Cho chúng mình xìn 3 tấm hình thật xinh nhé!");
        return;
      }
      onError("");
      onNext();
      return;
    }

    if (slide === 0) {
      const validationError = getIdentityError();
      if (validationError) {
        onError(validationError);
        return;
      }
      onError("");
      showSlide(1);
      return;
    }

    if (slide === 1) {
      if (headImages.length !== 3) {
        onError("Cho chúng mình xìn 3 tấm hình thật xinh nhé!");
        return;
      }
      onError("");
      showSlide(2);
      return;
    }

    if (!identity.privacyConsent) {
      onError("Bạn ơi nhớ đọc các điều lưu ý của SANYO nhen");
      return;
    }

    const validationError = getIdentityError();
    if (validationError) {
      showSlide(0);
      onError(validationError);
      return;
    }

    onError("");
    onNext();
  }

  return (
    <section className="fm-info-section">
      <div className={`fm-info-frame fm-info-frame--${entryPhase}`}>
        <img className="fm-info-frame__cover" src="/info/bia.png" alt="" />
        <img
          className="fm-info-frame__paper"
          src="/info/giay-vo-trang.png"
          alt=""
        />
        <div className="fm-info-frame__left-cluster" aria-hidden="true">
          <img
            className="fm-info-frame__aircon"
            src="/info/may-lanh.png"
            alt=""
          />
          <img className="fm-info-frame__human" src="/info/human1.png" alt="" />
        </div>

        <div className="fm-info-content">
          <FullMotionInfoHeading />

          <form
            className="fm-info-layout"
            noValidate
            onSubmit={handleSubmit}
            onTouchStart={(event) => {
              if (window.matchMedia("(max-width: 720px)").matches)
                event.stopPropagation();
            }}
            onTouchMove={(event) => {
              if (window.matchMedia("(max-width: 720px)").matches)
                event.stopPropagation();
            }}
            onTouchEnd={(event) => {
              if (window.matchMedia("(max-width: 720px)").matches)
                event.stopPropagation();
            }}
          >
            <div
              className="fm-info-carousel"
              data-slide={slide}
              ref={carousel}
              onScroll={(event) => {
                const track = event.currentTarget;
                if (track.clientWidth)
                  setSlide(Math.round(track.scrollLeft / track.clientWidth));
              }}
            >
              <div className="fm-info-slide fm-info-slide--form">
                <FullMotionInfoForm
                  identity={identity}
                  onChange={onChange}
                  onBack={onBack}
                  blocked={blocked}
                  starting={starting}
                />
              </div>
              <div className="fm-info-slide fm-info-slide--image">
                <HeadImageInput
                  value={headImages}
                  onChange={onHeadImagesChange}
                />
                <div className="fm-info-slide-controls">
                  <CommonButton type="submit" disabled={blocked}>Tiếp tục</CommonButton>
                </div>
              </div>
              <div className="fm-info-slide fm-info-slide--policy">
                <FullMotionInfoPolicySelect
                  idPrefix="mobile"
                  identity={identity}
                  onChange={onChange}
                />
                <div className="fm-info-mobile-controls">
                  <CommonButton
                    type="button"
                    variant="outline"
                    onClick={() => showSlide(1)}
                    disabled={blocked}
                  >
                    Quay lại
                  </CommonButton>
                  <CommonButton
                    type="submit"
                    loading={starting}
                    disabled={blocked}
                  >
                    Bắt đầu
                  </CommonButton>
                </div>
              </div>
            </div>
            <div className="fm-info-policy-desktop">
              <FullMotionInfoPolicySelect
                idPrefix="desktop"
                identity={identity}
                onChange={onChange}
              />
            </div>
            {slide === 0 && (
              <div className="fm-info-mobile-controls">
                <CommonButton
                  type="button"
                  variant="outline"
                  onClick={onBack}
                  disabled={blocked}
                >
                  Quay lại
                </CommonButton>
                <CommonButton type="submit" disabled={blocked}>Tiếp tục</CommonButton>
              </div>
            )}
          </form>
          {error && (
            <p role="alert" className="fm-message">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
