import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import TimelineCard from '@/features/timeline/TimelineCard'
import { I18nProvider } from '@/i18n/context'
import { FavoritesProvider } from '@/features/favorites/FavoritesContext'

const mockEvent = {
  id: '1',
  title: 'Test Event',
  description: 'Test Description',
  verse: 'Test Verse 1:1',
  date: '1000 a.C.',
  year: -1000,
  category: '01 - FIRST GENERATION',
  era: 'AGE of PATRIARCHS',
  eraDescription: 'Desde la creación...',
  imageUrl: null,
}

function renderWithI18n(ui: React.ReactNode, locale: 'es' | 'en' = 'es') {
  return render(
    <I18nProvider initialLocale={locale}>
      <FavoritesProvider>{ui}</FavoritesProvider>
    </I18nProvider>
  )
}

describe('TimelineCard', () => {
  it('renders event details correctly in Spanish', () => {
    renderWithI18n(<TimelineCard event={mockEvent as any} index={0} />, 'es')
    
    expect(screen.getByText('Test Event')).toBeInTheDocument()
    // date is formatted via formatDateString: '1000 a.C.' stays a.C. in es
    expect(screen.getByText('1000 a.C.')).toBeInTheDocument()
    expect(screen.getByText('Test Description')).toBeInTheDocument()
    // category is translated: 01 - FIRST GENERATION -> 01 - PRIMERA GENERACIÓN in es
    expect(screen.getByText('01 - PRIMERA GENERACIÓN')).toBeInTheDocument()
  })

  it('renders category in English when locale is en', () => {
    renderWithI18n(<TimelineCard event={mockEvent as any} index={0} />, 'en')
    expect(screen.getByText('01 - FIRST GENERATION')).toBeInTheDocument()
  })

  it('has AIDA attributes for accessibility and design hierarchy', () => {
    const { container } = renderWithI18n(<TimelineCard event={mockEvent as any} index={0} />)
    
    expect(container.querySelector('[data-aida="attention"]')).toBeInTheDocument()
    expect(container.querySelector('[data-aida="interest"]')).toBeInTheDocument()
    // Only attention + interest are currently used in TimelineCard (see src/features/timeline/TimelineCard.tsx)
    expect(container.querySelector('[data-aida="desire"]')).not.toBeInTheDocument()
    expect(container.querySelector('[data-aida="action"]')).not.toBeInTheDocument()
  })

  it('opens modal and shows localized verse label', async () => {
    renderWithI18n(<TimelineCard event={mockEvent as any} index={0} />, 'es')
    // Click the interest section to open modal
    const interest = document.querySelector('[data-aida="interest"]') as HTMLElement
    expect(interest).toBeInTheDocument()
    fireEvent.click(interest)

    // Modal should show verse label in Spanish
    expect(await screen.findByText('Versículo de Referencia')).toBeInTheDocument()
    expect(screen.getByText(/Test Verse 1:1/)).toBeInTheDocument()
  })

  it('shows English modal labels when locale is en', async () => {
    renderWithI18n(<TimelineCard event={mockEvent as any} index={0} />, 'en')
    const interest = document.querySelector('[data-aida="interest"]') as HTMLElement
    fireEvent.click(interest)
    expect(await screen.findByText('Reference Verse')).toBeInTheDocument()
  })
})
