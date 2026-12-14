"use client";

import type { Identity } from '@/lib/vision-session'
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

          <form className="fm-info-layout" noValidate onSubmit={event => { event.preventDefault(); onNext() }}>
            <FullMotionInfoForm identity={identity} onChange={onChange} />
            <FullMotionInfoPolicySelect identity={identity} onChange={onChange} />
          </form>
          {error && <p role="alert" className="fm-message">{error}</p>}
        </div>
      </div>
    </section>
  );
}
