import { ArrowLeft, ArrowRight } from "lucide-react";
import type { FormEvent } from "react";
import { useMemo } from "react";
import { CommonButton, SingleChoiceSelector } from "@/components/common";
import { useFullMotionStore } from "@/stores/full-motion.store";
import type { JourneyQuestion } from "@/types/journey-question.types";
import type { MotionQuestion } from "../../../types";

type Props = {
  question: MotionQuestion;
  legacyQuestion?: JourneyQuestion;
  selectedAnswer: string;
  isLastStep: boolean;
  onAnswer: (questionId: string, answerId: string) => void;
  onBack: () => void;
  onNext: () => void;
};

export function FullMotionQuestionAnswerForm({
  question,
  legacyQuestion,
  selectedAnswer,
  isLastStep,
  onAnswer,
  onBack,
  onNext,
}: Props) {
  const editing = useFullMotionStore(
    (state) => state.session?.editingTopicId === question.id,
  );
  const customAnswerValue =
    question.id === "career"
      ? "other_achievement"
      : question.id === "learning"
        ? "other_skill"
        : question.id === "travel"
          ? "other_destination"
          : undefined;

  const customAnswer = legacyQuestion?.answers.find(
    (answer) => answer.value === customAnswerValue,
  );

  const answerOptions = useMemo(() => {
    const configuredOptions =
      legacyQuestion?.answers
        .filter((answer) => answer.value !== customAnswerValue)
        .map((answer) => ({
          value: answer.value,
          label: answer.content,
        })) ?? [];

    return configuredOptions.length > 0
      ? configuredOptions
      : question.answers
          .filter((answer) => answer.id !== customAnswerValue)
          .map((answer) => ({
            value: answer.id,
            label: answer.label,
          }));
  }, [legacyQuestion, question, customAnswerValue]);

  const allowCustomAnswer = legacyQuestion?.allowCustomAnswer ?? true;

  const fallbackCustomLabel =
    question.id === "career"
      ? "Thành tựu khác bạn mơ"
      : question.id === "learning"
        ? "Kỹ năng khác bạn mơ"
        : question.id === "travel"
          ? "Viết điểm đến khác"
          : "Viết thêm";

  const customLabel = `${(customAnswer?.content ?? fallbackCustomLabel)
    .trim()
    .replace(/[:：]+$/, "")}:`;

  const canProceed =
    selectedAnswer.trim().length > 0 &&
    selectedAnswer.trim() !== customAnswerValue;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canProceed) onNext();
  };

  return (
    <form
      className="fm-question-step-form journey--screens"
      onSubmit={handleSubmit}
    >
      <SingleChoiceSelector
        options={answerOptions}
        value={selectedAnswer}
        onChange={(value) => onAnswer(question.id, value)}
        allowCustom={allowCustomAnswer}
        customValue={customAnswerValue}
        customLabel={customLabel}
        name={`question-${question.id}`}
        className="fm-question-answer-options"
      />
      <div
        className="fm-question-mobile-progress"
        aria-label={`Câu ${["career", "relationships", "travel", "learning"].indexOf(question.id) + 2} trên 5`}
      >
        {["vibe", "career", "relationships", "travel", "learning"].map((id) => (
          <span
            key={id}
            aria-current={id === question.id ? "step" : undefined}
          />
        ))}
      </div>
      <div className="fm-question-step-actions">
        <CommonButton
          variant="outline"
          type="button"
          onClick={onBack}
          icon={<ArrowLeft size={16} />}
          iconPosition="start"
        >
          QUAY LẠI
        </CommonButton>
        <CommonButton
          variant="primary"
          type="submit"
          disabled={!canProceed}
          icon={<ArrowRight size={16} />}
        >
          {editing ? "Lưu và xem lại" : isLastStep ? "Xem lại" : "KẾ TIẾP"}
        </CommonButton>
      </div>
    </form>
  );
}
