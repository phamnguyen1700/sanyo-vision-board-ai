import { ArrowRight } from 'lucide-react'
import { CommonButton } from '@/components/common/button'

import type { Identity } from '@/lib/vision-session'

export function FullMotionInfoForm({ identity, onChange }: { identity: Identity; onChange: (patch: Partial<Identity>) => void }) {
  return (
    <div className="fm-info-form">
      <label className="fm-info-field">
        <span>1. Bạn ơi, cho SANYO xin bí danh nha!</span>
        <input
          name="name" maxLength={160} value={identity.name} onChange={e => onChange({ name: e.target.value })}
          type="text"
          autoComplete="given-name"
          placeholder="Mình điền ở đây nè"
          required
        />
      </label>

      <label className="fm-info-field">
        <span>2. SANYO nên xưng hô với bạn thế nào nhỉ?</span>
        <select name="gender" value={identity.gender} onChange={e => onChange({ gender: e.target.value })} required>
          <option value="" disabled>NAM/NỮ</option>
          <option value="Nữ">Nữ</option>
          <option value="Nam">NAM</option>
          <option value="Không muốn nói">Khác</option>
        </select>
      </label>

      <label className="fm-info-field">
        <span>3. Cho SANYO xin thông tin liên lạc với!</span>
        <input
          name="phone" value={identity.phone} onChange={e => onChange({ phone: e.target.value })}
          type="tel"
          autoComplete="tel"
          placeholder="Mình điền ở đây nè"
          required
        />
      </label>

      <CommonButton variant="primary" className="fm-info-submit" type="submit" icon={<ArrowRight size={16} />}>BẮT ĐẦU</CommonButton>
    </div>
  );
}

