import type { ReactNode } from 'react'
import type { AmountStep } from '../domain/quantity'
import { SpinArrow } from './SpinArrow'
import { SpinButton } from './SpinButton'

type ValueSpinnerProps = {
  label: string
  shownValue: ReactNode
  valueText: string
  value: number | null
  minimum?: number
  maximum?: number
  onStep: (step: AmountStep) => void
}

export function ValueSpinner({
  label,
  shownValue,
  valueText,
  value,
  minimum,
  maximum,
  onStep,
}: ValueSpinnerProps) {
  return (
    <SpinButton
      label={label}
      className="valueSpinner"
      value={value}
      minimum={minimum}
      maximum={maximum}
      valueText={valueText}
      onStep={onStep}
    >
      <span className="spinnerValue" aria-hidden="true">
        {shownValue}
      </span>
      <span className="spinArrows">
        <SpinArrow symbol="▲" onPress={() => onStep(1)} />
        <SpinArrow symbol="▼" onPress={() => onStep(-1)} />
      </span>
    </SpinButton>
  )
}
