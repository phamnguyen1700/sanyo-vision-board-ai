import { FullMotionHomeBoard } from "./components/full-motion-home-board";
import { FullMotionHomeText } from "./components/full-motion-home-text";

export function FullMotionHome() {
  return (
    <section className="fm-hero">
      <FullMotionHomeText />
      <FullMotionHomeBoard />
    </section>
  );
}
