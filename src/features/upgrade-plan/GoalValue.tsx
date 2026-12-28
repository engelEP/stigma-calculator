import type { Goal } from '../../domain/recommendation.ts'
import { GoalStatus } from '../../domain/recommendation.ts'
import { useI18n } from '../../i18n/useI18n.ts'

interface Props {
  goal: Goal
  /** Only a reason to switch is shown as good news. */
  isReasonToSwitch: boolean
}

/** Answers the question of the column with yes or no and, if no, from which level it is yes. */
export function GoalValue({ goal, isReasonToSwitch }: Props) {
  const { messages, format } = useI18n()
  const texts = messages.upgrade
  switch (goal.status) {
    case GoalStatus.Reached:
      return (
        <span className={`font-semibold ${isReasonToSwitch ? 'text-good' : ''}`}>{texts.yes}</span>
      )
    case GoalStatus.Unreachable:
      return <span className="text-muted">{texts.never}</span>
    case GoalStatus.Reachable:
      return (
        <span className="block whitespace-nowrap">
          <span className="block font-semibold">{texts.no}</span>
          <span className="block">{texts.goal(goal.level)}</span>
          <span className="block text-xs text-muted">
            {goal.needsBonus ? texts.needsBonus : texts.experience(format.integer(goal.experience))}
          </span>
        </span>
      )
  }
}
