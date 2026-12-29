import { Checkbox } from '@/components/ui/checkbox'
import type { Identity } from '@/lib/vision-session'

const privacyNoticeUrl = 'https://brand.sanyo.com/vn/privacy-notice.html'

export function FullMotionInfoPolicySelect({ identity, onChange, idPrefix = 'info' }: { identity: Identity; onChange: (patch: Partial<Identity>) => void; idPrefix?: string }) {
  return (
    <fieldset className="fm-info-policy">
      <legend>Chính sách &amp; lựa chọn</legend>

      <label className="fm-info-consent-card__item fm-info-consent">
        <Checkbox id={`${idPrefix}-privacy-consent`} name="privacyConsent" checked={identity.privacyConsent} onCheckedChange={value => onChange({ privacyConsent: value === true })} required />
        <span>
          Tôi đã đọc và đồng ý với{' '}
          <a href={privacyNoticeUrl} target="_blank" rel="noreferrer">
            <strong>Thông báo Quyền riêng tư</strong>
          </a>{' '}
          của SANYO
        </span>
      </label>

      <label className="fm-info-consent-card__item fm-info-consent">
        <Checkbox id={`${idPrefix}-personalization-consent`} name="dataUsageConsent" checked={identity.dataUsageConsent} onCheckedChange={value => onChange({ dataUsageConsent: value === true })} />
        <span>
          Tôi đồng ý để SANYO lưu trữ và sử dụng dữ liệu của tôi cho các hoạt động chăm sóc khách hàng và nghiên cứu thị trường trong tương lai.
        </span>
      </label>

      <label className="fm-info-consent-card__item fm-info-consent">
        <Checkbox id={`${idPrefix}-marketing-consent`} name="marketingConsent" checked={identity.marketingConsent} onCheckedChange={value => onChange({ marketingConsent: value === true })} />
        <span>
          Tôi đồng ý nhận thông tin sản phẩm, khuyến mãi và sự kiện từ SANYO qua Zalo OA, SMS, hoặc điện thoại.
        </span>
      </label>
    </fieldset>
  )
}
