export function FullMotionHomeText() {
  return (
      <div className="fm-hero-copy fm-reveal">
                <div className="fm-home-badges" aria-label="2027 MANIFEST VISION BOARD 2027">
                  <span className="fm-pill">2027 MANIFEST VISION BOARD</span>
                  <span className="fm-year-digits" aria-hidden="true">
                    {[2, 0, 2, 7].map((digit, digitIndex) => (
                      <span className="fm-year-digit" key={`${digit}-${digitIndex}`}>
                        {digit}
                      </span>
                    ))}
                  </span>
                </div>
                <p className="fm-eyebrow">2027 sắp đến rồi,</p>
                <h1>
                  <span>CÙNG SANYO</span> ĐẶT RA MỤC TIÊU MÁT-NIFEST CHO NĂM TỚI THÔI!
                </h1>
                <p className="fm-caption">
                  Bằng cách chia sẻ về dự định cho năm sau, SANYO sẽ giúp bạn hình dung một năm mới thật là COOL!
                </p>
              </div>
  );
}
