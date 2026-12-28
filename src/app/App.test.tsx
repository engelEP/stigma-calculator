import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../i18n/I18nProvider.tsx'
import { App } from './App.tsx'

class ResizeObserverStub {
  observe = vi.fn()
  disconnect = vi.fn()
}

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
  vi.stubGlobal('ResizeObserver', ResizeObserverStub)
})

afterEach(cleanup)

function renderApp() {
  return render(
    <I18nProvider>
      <App />
    </I18nProvider>,
  )
}

async function replaceValue(field: HTMLElement, value: string) {
  await userEvent.clear(field)
  await userEvent.type(field, value)
}

async function fillLevel(stigma: string, value: string) {
  await replaceValue(screen.getByRole('textbox', { name: stigma }), value)
}

async function enterBerserker() {
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Class' }), 'Berserker')
  await fillLevel('Molten Demon Zone', '44')
  await fillLevel('Infernal Thunder Prison', '17')
  await userEvent.selectOptions(
    screen.getByRole('combobox', { name: /using now/ }),
    'Molten Demon Zone',
  )
}

const getCard = (title: string) => {
  const card = screen.getByRole('heading', { name: title }).closest('section')
  if (!card) throw new Error(`missing card ${title}`)
  return within(card)
}

describe('App', () => {
  it('guides the user when there are no levels yet', () => {
    renderApp()
    expect(
      getCard('Which one to use now').getByText(/Enter the level of at least one/),
    ).toBeTruthy()
  })

  it('answers the reference case and says what it assumes', async () => {
    renderApp()
    await enterBerserker()
    const recommendation = getCard('Which one to use now')
    expect(recommendation.getByText('Keep using Molten Demon Zone')).toBeTruthy()

    const step = getCard('What to level up').getByRole('row', { name: /Infernal/ })
    expect(within(step).getByText('Yes from Lv. 35')).toBeTruthy()
    expect(within(step).getByText('Yes')).toBeTruthy()
    expect(recommendation.getByText(/hits harder, but .* 3.5% less damage in total/)).toBeTruthy()
    expect(within(step).getByText('~88,300 XP')).toBeTruthy()
    expect(
      getCard('What to level up').getByText(/never beat it.*Blood Strike.*Expert Lionheart/),
    ).toBeTruthy()
    expect(getCard('Compare two ultimates').getByText(/more than 44.6%/)).toBeTruthy()

    expect(recommendation.getByText(/deals 30% of your damage .* bonus of \+50%/)).toBeTruthy()
  })

  it('explains each column of the upgrade plan on demand', async () => {
    renderApp()
    await enterBerserker()
    const button = screen.getByRole('button', { name: 'Explanation: Lose nothing?' })
    expect(screen.queryByRole('tooltip')).toBeNull()
    await userEvent.click(button)
    expect(screen.getByRole('tooltip').textContent).toMatch(/matches or beats yours/)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('updates the differences while other levels are tried', async () => {
    renderApp()
    await enterBerserker()
    const card = getCard('Compare two ultimates')
    const slider = card.getByRole<HTMLInputElement>('slider', { name: 'Infernal Thunder Prison' })
    const other = card.getByRole<HTMLInputElement>('slider', { name: 'Molten Demon Zone' })
    const bonus = () =>
      card.getByRole('row', { name: /^Damage bonus against monsters/ }).textContent
    const before = bonus()
    expect([other.value, slider.value]).toEqual(['44', '17'])

    fireEvent.change(slider, { target: { value: '35' } })
    expect(card.getByRole('columnheader', { name: /Infernal.*35/ })).toBeTruthy()
    expect(bonus()).toMatch(/76%76%.*0%/)
    expect(other.value).toBe('44')

    const field = card.getByRole('textbox', { name: 'Infernal Thunder Prison Lv.' })
    await replaceValue(field, '20')
    expect([other.value, slider.value]).toEqual(['44', '20'])

    await userEvent.click(card.getByRole('checkbox', { name: 'Use the same level for both' }))
    fireEvent.change(slider, { target: { value: '50' } })
    expect([other.value, slider.value]).toEqual(['45', '50'])

    await userEvent.click(card.getByRole('button', { name: 'Back to my levels' }))
    expect(bonus()).toBe(before)
    expect(
      screen.getByRole<HTMLInputElement>('textbox', { name: 'Infernal Thunder Prison' }).value,
    ).toBe('17')
  })

  it('explains invalid numbers and keeps the last valid one', async () => {
    renderApp()
    await enterBerserker()
    await fillLevel('Infernal Thunder Prison', '-')
    expect(screen.getByRole('alert').textContent).toBe('Enter a whole number from 0 to 50.')
    await userEvent.tab()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('remembers the profile', async () => {
    const { unmount } = renderApp()
    await enterBerserker()
    unmount()
    renderApp()
    expect(screen.getByText('Keep using Molten Demon Zone')).toBeTruthy()
  })

  it('turns numbers out of range into the closest limit', async () => {
    renderApp()
    await enterBerserker()
    await fillLevel('Infernal Thunder Prison', '46')
    expect(getCard('Which one to use now').getByText(/^Switch to Infernal/)).toBeTruthy()

    const molten = screen.getByRole<HTMLInputElement>('textbox', { name: 'Molten Demon Zone' })
    await replaceValue(molten, '600')
    expect(molten.value).toBe('45')
    await replaceValue(molten, '-1')
    expect(molten.value).toBe('0')
    expect(screen.queryByRole('alert')).toBeNull()

    const card = getCard('Compare two ultimates')
    const tried = card.getByRole<HTMLInputElement>('textbox', {
      name: 'Infernal Thunder Prison Lv.',
    })
    await replaceValue(tried, '600')
    expect(tried.value).toBe('50')
    await replaceValue(tried, '-1')
    expect(tried.value).toBe('1')
    // Every key counts: -5 is already the minimum, and the 0 must not turn it into 10.
    await replaceValue(tried, '-50')
    expect(tried.value).toBe('1')
    await replaceValue(tried, '50')
    expect(
      card.getByRole<HTMLInputElement>('slider', { name: 'Infernal Thunder Prison' }).value,
    ).toBe('50')
  })

  it.each([
    ['Español', 'es', 'Tu personaje'],
    ['Português', 'pt', 'Seu personagem'],
  ])('starts in English and remembers %s', async (language, lang, title) => {
    const { unmount } = renderApp()
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'English' }).checked).toBe(true)
    await userEvent.click(screen.getByRole('radio', { name: language }))
    expect(screen.getByRole('heading', { name: title })).toBeTruthy()
    expect(document.documentElement.lang).toBe(lang)
    unmount()
    renderApp()
    expect(screen.getByRole<HTMLInputElement>('radio', { name: language }).checked).toBe(true)
  })
})
