import type { HomeBoardMotionPhase } from '@/hooks/full-motion/use-home-board-motion'

export function FullMotionHomeBoard({ motionPhase }: { motionPhase: HomeBoardMotionPhase }) {
  return (
      <div className={`fm-board-wrap fm-home-board fm-home-board--${motionPhase}`}>
                <div className="fm-corkboard" aria-label="Bang cam hung 2027" />

                <div
                  className="fm-board-cluster fm-board-cluster--comfort"
                  role="group"
                  aria-label="Thoai mai, that don gian"
                >
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--comfort fm-home-motion-tilt fm-home-motion-tilt--a"
                    src="/home/assets/thoai-mai.png"
                    alt="Thoai mai"
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--simple fm-home-motion-tilt fm-home-motion-tilt--b"
                    src="/home/assets/that-don-gian.png"
                    alt="That don gian"
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--blue-star fm-home-motion-tilt fm-home-motion-tilt--c"
                    src="/home/assets/sao-xanh-bien.png"
                    alt=""
                  />
                </div>

                <div
                  className="fm-board-cluster fm-board-cluster--cooling"
                  role="group"
                  aria-label="May lanh cung ghim va luong gio"
                >
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--wind"
                    src="/home/assets/gio-may-lanh.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--unit"
                    src="/home/assets/may-lanh.png"
                    alt="May lanh SANYO"
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--pin"
                    src="/home/assets/ghim-may-lanh.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--sanyo-wordmark"
                    src="/home/assets/SANYO.png"
                    alt="SANYO"
                  />
                </div>

                <div
                  className="fm-board-cluster fm-board-cluster--travel"
                  role="group"
                  aria-label="Du lich, Dung Cool, Dung Chat va ky nang"
                >
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--travel-photo"
                    src="/home/assets/du-lich.png"
                    alt="Anh du lich"
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--beige-paper"
                    src="/home/assets/giay-lot-be.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--gold-star"
                    src="/home/assets/sao-vang.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--cool-label fm-home-motion-tilt fm-home-motion-tilt--d"
                    src="/home/assets/dung-cool.png"
                    alt="Dung Cool"
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--quality-label fm-home-motion-tilt fm-home-motion-tilt--e"
                    src="/home/assets/dung-chat.png"
                    alt="Dung Chat"
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--skill-photo"
                    src="/home/assets/kynang.png"
                    alt="Ky nang"
                  />
                </div>

                <div
                  className="fm-board-cluster fm-board-cluster--manifest"
                  role="img"
                  aria-label="Mat-Nifest 2027"
                >
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--manifest"
                    src="/home/assets/mat-nifest.png"
                    alt=""
                  />
                </div>

                <div
                  className="fm-board-cluster fm-board-cluster--memories"
                  role="group"
                  aria-label="Kep giay, quan he va thanh tuu"
                >
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--red-backing"
                    src="/home/assets/giay-lot-do.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--relationships"
                    src="/home/assets/quanhe.png"
                    alt="Quan he"
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--paper-clip"
                    src="/home/assets/kep-giay.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--achievement"
                    src="/home/assets/thanhtuu.png"
                    alt="Thanh tuu"
                  />
                </div>

                <div
                  className="fm-board-cluster fm-board-cluster--new-year"
                  role="group"
                  aria-label="2027, sao hong va luong gio"
                >
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--year"
                    src="/home/assets/2027.png"
                    alt="2027"
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--red-pin"
                    src="/home/assets/ghim-do.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--pink-star"
                    src="/home/assets/sao-hong.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--year-wind"
                    src="/home/assets/gio.png"
                    alt=""
                  />
                </div>

                <div
                  className="fm-board-cluster fm-board-cluster--talents"
                  role="group"
                  aria-label="Ba nguoi ban trong anh Mat-Nifest"
                >
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--talent-duo"
                    src="/home/assets/talent-duo.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--broadcast-pink fm-home-motion-broadcast fm-home-motion-broadcast--same"
                    src="/home/assets/phat-thanh/phat-thanh-hong.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--broadcast-yellow fm-home-motion-broadcast fm-home-motion-broadcast--same"
                    src="/home/assets/phat-thanh/phat-thanh-vang.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--broadcast-blue fm-home-motion-broadcast fm-home-motion-broadcast--inverse"
                    src="/home/assets/phat-thanh/phat-thanh-xanh.png"
                    alt=""
                  />
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--talent-girl"
                    src="/home/assets/talent-girl.png"
                    alt=""
                  />
                </div>

                <div className="fm-board-cluster fm-board-cluster--callout">
                  <img
                    className="fm-board-cluster__asset fm-board-cluster__asset--callout-arrow fm-home-motion-pulse"
                    src="/home/assets/mui-ten.png"
                    alt=""
                  />
                  <a className="fm-board-cluster__asset fm-board-cluster__asset--callout-button fm-home-motion-pulse" href="#info">
                    <img src="/home/assets/button-manifest.png" alt="Mát-Nifest với SANYO nha!" />
                  </a>
                </div>

                <span className="fm-board-shadow" />
              </div>
  );
}
