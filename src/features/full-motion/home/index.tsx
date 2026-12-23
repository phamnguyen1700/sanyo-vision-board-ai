import { FullMotionHomeBoard } from "./components/full-motion-home-board";
import { FullMotionHomeText } from "./components/full-motion-home-text";
import { useHomeBoardMotion } from "@/hooks/full-motion/use-home-board-motion";

export function FullMotionHome({ active = false }: { active?: boolean }) {
  const motionPhase = useHomeBoardMotion(active)

  return (
    <section className="fm-hero">
      <div className="fm-home-stack">
        <div className="fm-home-text-block">
          <FullMotionHomeText />
        </div>
        <FullMotionHomeBoard motionPhase={motionPhase} />
      </div>
    </section>
  );
}
