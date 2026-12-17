"use client";

import type { Identity } from '@/lib/vision-session'
import { useRef, useState } from 'react'
import { CommonButton } from '@/components/common/button'
import { FullMotionInfoForm } from "./components/full-motion-info-form";
import { FullMotionInfoHeading } from "./components/full-motion-info-heading";
import { FullMotionInfoPolicySelect } from "./components/full-motion-info-policy-select";

type Props = {
  identity: Identity
  onChange: (patch: Partial<Identity>) => void
  onNext: () => void
  error: string
}

export function FullMotionInfo({ identity, onChange, onNext, error }: Props) {
  const carousel = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState(0)
  function showSlide(index: number) {
    const track = carousel.current
    if (track) track.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' })
  }
  return (
    <section className="fm-info-section">
      <div className="fm-info-frame">
        <img className="fm-info-frame__cover" src="/info/bia.png" alt="" />
        <img className="fm-info-frame__paper" src="/info/giay-vo-trang.png" alt="" />
        <div className="fm-info-frame__left-cluster" aria-hidden="true">
          <img className="fm-info-frame__aircon" src="/info/may-lanh.png" alt="" />
          <img className="fm-info-frame__human" src="/info/human1.png" alt="" />
        </div>

        <div className="fm-info-content">
          <FullMotionInfoHeading />

          <form className="fm-info-layout" noValidate onSubmit={event => {
            event.preventDefault()
            if (window.matchMedia('(max-width: 720px)').matches && slide === 0) {
              showSlide(1)
              return
            }
            onNext()
          }}
            onTouchStart={event => { if (window.matchMedia('(max-width: 720px)').matches) event.stopPropagation() }}
            onTouchMove={event => { if (window.matchMedia('(max-width: 720px)').matches) event.stopPropagation() }}
            onTouchEnd={event => { if (window.matchMedia('(max-width: 720px)').matches) event.stopPropagation() }}>
            <div className="fm-info-carousel" data-slide={slide} ref={carousel} onScroll={event => {
              const track = event.currentTarget
              if (track.clientWidth) setSlide(Math.round(track.scrollLeft / track.clientWidth))
            }}>
              <div className="fm-info-slide fm-info-slide--form">
                <FullMotionInfoForm identity={identity} onChange={onChange} />
              </div>
              <div className="fm-info-slide fm-info-slide--policy">
                <FullMotionInfoPolicySelect identity={identity} onChange={onChange} />
                <div className="fm-info-mobile-controls">
                  <CommonButton type="button" variant="outline" onClick={() => showSlide(0)}>← Quay lại</CommonButton>
                  <CommonButton type="submit">Bắt đầu →</CommonButton>
                </div>
              </div>
            </div>
            {slide === 0 && <div className="fm-info-mobile-controls">
              <CommonButton type="button" onClick={() => showSlide(1)}>Tiếp tục →</CommonButton>
            </div>}
          </form>
          {error && <p role="alert" className="fm-message">{error}</p>}
        </div>
      </div>
    </section>
  );
}
