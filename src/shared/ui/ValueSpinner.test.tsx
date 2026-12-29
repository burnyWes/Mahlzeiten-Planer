import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { AmountStep } from '../domain/quantity'
import { ValueSpinner } from './ValueSpinner'

function renderValueSpinner() {
  const steps: AmountStep[] = []
  render(
    <ValueSpinner
      label="Anzahl Tage"
      shownValue={7}
      valueText="7 Tage"
      value={7}
      minimum={1}
      maximum={10}
      onStep={(step) => steps.push(step)}
    />,
  )
  return { steps, field: screen.getByRole('spinbutton') }
}

describe('ValueSpinner', () => {
  it('offers itself as one adjustable element named by its label', () => {
    const { field } = renderValueSpinner()

    expect(field).toHaveAccessibleName('Anzahl Tage')
    expect(field).toHaveAttribute('aria-valuenow', '7')
    expect(field).toHaveAttribute('aria-valuetext', '7 Tage')
    expect(field).toHaveAttribute('aria-valuemin', '1')
    expect(field).toHaveAttribute('aria-valuemax', '10')
  })

  it('shows its value without reading it a second time', () => {
    renderValueSpinner()

    expect(screen.getByText('7')).toHaveAttribute('aria-hidden', 'true')
  })

  it('steps up and down with its arrows', async () => {
    const { steps } = renderValueSpinner()

    await userEvent.click(screen.getByText('▲'))
    await userEvent.click(screen.getByText('▼'))

    expect(steps).toEqual([1, -1])
  })

  it('steps with the arrow keys', async () => {
    const { steps, field } = renderValueSpinner()

    field.focus()
    await userEvent.keyboard('{ArrowUp}{ArrowDown}')

    expect(steps).toEqual([1, -1])
  })
})
