import { useState } from 'react'
import type { AmountStep } from '../../shared/domain/quantity'
import { BottomBar } from '../../shared/ui/BottomBar'
import { SaveIcon } from '../../shared/ui/SaveIcon'
import { useHeadingFocus } from '../../shared/ui/useHeadingFocus'
import { ValueSpinner } from '../../shared/ui/ValueSpinner'
import {
  periodDaysPhrase,
  periodStartAnnouncement,
  planDateHeading,
  planDateName,
} from '../domain/announcements'
import { dayNumberOf, daysAfter, type PlanDate } from '../domain/planDate'
import {
  MAX_PERIOD_DAYS,
  MIN_PERIOD_DAYS,
  withShiftedStart,
  withStart,
  withSteppedDays,
  type PlanPeriod,
} from '../domain/planPeriod'

type PeriodPageProps = {
  period: PlanPeriod
  onApply: (period: PlanPeriod) => void
  onBack: () => void
  today: PlanDate
  announce: (text: string) => void
}

export function PeriodPage({
  period,
  onApply,
  onBack,
  today,
  announce,
}: PeriodPageProps) {
  const heading = useHeadingFocus()
  const [chosen, setChosen] = useState(period)

  function shiftStart(step: AmountStep) {
    setChosen(withShiftedStart(chosen, step))
  }

  function startOn(start: PlanDate) {
    setChosen(withStart(chosen, start))
    announce(periodStartAnnouncement(start))
  }

  function stepDays(step: AmountStep) {
    setChosen(withSteppedDays(chosen, step))
  }

  return (
    <main className="page">
      <button type="button" onClick={onBack}>
        Zurück zum Wochenplan
      </button>
      <h1 ref={heading} tabIndex={-1}>
        Zeitraum
      </h1>
      <div className="field" role="group" aria-labelledby="periodStartLabel">
        <span id="periodStartLabel">Startdatum</span>
        <ValueSpinner
          label="Startdatum"
          shownValue={planDateHeading(chosen.start)}
          valueText={planDateName(chosen.start)}
          // WebKit sends the arrow key a second time when aria-valuenow stays
          // the same, see alterRangeValue in https://github.com/WebKit/WebKit/blob/main/Source/WebCore/accessibility/AccessibilityNodeObject.cpp
          value={dayNumberOf(chosen.start)}
          onStep={shiftStart}
        />
        <div className="dateShortcuts">
          <button type="button" onClick={() => startOn(today)}>
            Heute
          </button>
          <button type="button" onClick={() => startOn(daysAfter(today, 1))}>
            Morgen
          </button>
        </div>
      </div>
      <div className="field" role="group" aria-labelledby="periodDaysLabel">
        <span id="periodDaysLabel">Anzahl Tage</span>
        <ValueSpinner
          label="Anzahl Tage"
          shownValue={chosen.days}
          valueText={periodDaysPhrase(chosen.days)}
          value={chosen.days}
          minimum={MIN_PERIOD_DAYS}
          maximum={MAX_PERIOD_DAYS}
          onStep={stepDays}
        />
      </div>
      <BottomBar>
        <button type="button" onClick={() => onApply(chosen)}>
          <SaveIcon />
          Übernehmen
        </button>
      </BottomBar>
    </main>
  )
}
