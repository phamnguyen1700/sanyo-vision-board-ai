import { FullMotionHomeBoard } from "./components/full-motion-home-board";
import { FullMotionHomeText } from "./components/full-motion-home-text";

export function FullMotionHome() {
  return (
    <section className="fm-hero">
      <div className="fm-home-stack">
        <div className="fm-home-text-block">
          <FullMotionHomeText />
        </div>
        <FullMotionHomeBoard />
      </div>
    </section>
  );
}
