import type { MotionQuestion } from '@/types/full-motion.types'

type Props = {
  question: MotionQuestion
  flowNumber: number
}

export function FullMotionQuestionText({ question, flowNumber }: Props) {
  if (question.id === 'career') {
    return (
      <header className="fm-question-step-text fm-question-step-text--career">
        <h2>
          <span>NĂM NAY NHẤT ĐỊNH</span> <em>PHẢI ĐẠT ĐƯỢC</em>
          <br />
          <strong>THÀNH TỰU</strong> <span>GÌ ĐẤY BẠN ƠI?</span>
        </h2>
      </header>
    )
  }

  if (question.id === 'relationships') {
    return (
      <header className="fm-question-step-text fm-question-step-text--relationship">
        <h2>
          <span>NĂM NAY</span>
          <br />
          <strong>ĐƯỜNG TÌNH</strong> <span>RA SAO NÈ?</span>
        </h2>
      </header>
    )
  }

  if (question.id === 'travel') {
    return (
      <header className="fm-question-step-text fm-question-step-text--travel">
        <h2>
          <span>NĂM 2027</span>
          <br />
          <strong>“CHU DU”</strong> <span>KIỂU NÀO NÈ BẠN ƠI?</span>
        </h2>
      </header>
    )
  }

  if (question.id === 'learning') {
    return (
      <header className="fm-question-step-text fm-question-step-text--learning">
        <h2>
          <span>BẠN MUỐN NĂM NAY CÓ THÊM</span>
          <br />
          <strong>KỸ NĂNG</strong> <span>MỚI GÌ?</span>
        </h2>
      </header>
    )
  }

  return (
    <header className="fm-info-heading fm-question-step-text">
      <p>{question.title}</p>
      <h2>{question.subtitle}</h2>
      <span>CÂU {String(flowNumber).padStart(2, '0')} · VISION BOARD 2027</span>
    </header>
  )
}
