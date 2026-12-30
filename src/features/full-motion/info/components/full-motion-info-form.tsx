import { ArrowLeft, ArrowRight } from "lucide-react";
import { CommonButton } from "@/components/common/button";

import type { Identity } from "@/lib/vision-session";

export function FullMotionInfoForm({
  identity,
  onChange,
  onBack,
  blocked = false,
  starting = false,
}: {
  identity: Identity;
  onChange: (patch: Partial<Identity>) => void;
  onBack: () => void;
  blocked?: boolean;
  starting?: boolean;
}) {
  return (
    <div className="fm-info-form">
      <label className="fm-info-field">
        <span>1. Bạn ơi, cho SANYO xin bí danh nha!</span>
        <input
          name="name"
          maxLength={24}
          value={identity.name}
          onChange={(e) => onChange({ name: e.target.value })}
          type="text"
          autoComplete="given-name"
          placeholder="Mình điền ở đây nè"
          required
        />
      </label>

      <label className="fm-info-field">
        <span>2. SANYO nên xưng hô với bạn thế nào nhỉ?</span>
        <select
          name="gender"
          value={identity.gender}
          onChange={(e) => onChange({ gender: e.target.value })}
          required
        >
          <option value="" disabled>
            Chọn giới tính của bạn
          </option>
          <option value="Nữ">Nữ</option>
          <option value="Nam">Nam</option>
          <option value="Khác">Khác</option>
        </select>
      </label>

      <label className="fm-info-field">
        <span>3. Mình điền số điện thoại ở đây nè</span>
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Nhập số điện thoại của bạn"
          value={identity.phone}
          onChange={(e) =>
            onChange({ phone: e.target.value.replace(/[\s()-]/g, "") })
          }
          required
        />
      </label>

      <div className="fm-info-form-actions">
        <CommonButton
          type="button"
          variant="outline"
          className="fm-info-back"
          icon={<ArrowLeft size={16} />}
          iconPosition="start"
          onClick={onBack}
          disabled={blocked}
        >
          Quay lại
        </CommonButton>
        <CommonButton
          variant="primary"
          className="fm-info-submit"
          type="submit"
          icon={<ArrowRight size={16} />}
          loading={starting}
          disabled={blocked}
        >
          BẮT ĐẦU
        </CommonButton>
      </div>
    </div>
  );
}
