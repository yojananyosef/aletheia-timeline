import { describe, it, expect } from 'vitest'
import { formatYear, formatDateString, translateEra, translateCategory, translateEraDescription } from '@/i18n/utils'
import { getLocalizedEvent, hasTranslation } from '@/i18n/content'
import { render, screen, fireEvent } from '@testing-library/react'
import LanguageSwitcher from '@/i18n/LanguageSwitcher'
import { I18nProvider } from '@/i18n/context'

describe('i18n utils', () => {
  it('formatYear localizes correctly', () => {
    expect(formatYear(-3899, 'es')).toBe('3899 a.C.')
    expect(formatYear(-3899, 'en')).toBe('3899 BC')
    expect(formatYear(33, 'es')).toBe('33 d.C.')
    expect(formatYear(33, 'en')).toBe('33 AD')
    expect(formatYear(0, 'es')).toBe('0 d.C.')
  })

  it('formatDateString normalizes BC/AD', () => {
    expect(formatDateString('3899–2969 BC', 'es')).toBe('3899–2969 a.C.')
    expect(formatDateString('3899 a.C.', 'en')).toBe('3899 BC')
    expect(formatDateString('33 d.C.', 'en')).toBe('33 AD')
    expect(formatDateString('606 BC–2020 AD', 'es')).toBe('606 a.C.–2020 d.C.')
  })

  it('translateEra maps correctly', () => {
    expect(translateEra('AGE of PATRIARCHS', 'es')).toBe('ERA DE LOS PATRIARCAS')
    expect(translateEra('AGE of PATRIARCHS', 'en')).toBe('AGE of PATRIARCHS')
    expect(translateEra('AGE of CHRIST', 'es')).toBe('ERA DE CRISTO')
  })

  it('translateCategory maps 14 variants', () => {
    expect(translateCategory('01 - FIRST GENERATION', 'es')).toBe('01 - PRIMERA GENERACIÓN')
    expect(translateCategory('01 - FIRST GENERATION', 'en')).toBe('01 - FIRST GENERATION')
    expect(translateCategory('12 - REFORMATION', 'es')).toBe('12 - LA REFORMA')
    expect(translateCategory('12 - THE REFORMATION', 'es')).toBe('12 - LA REFORMA')
    expect(translateCategory('13 - REVELATION PROPHECIES', 'es')).toBe('13 - PROFECÍAS DE APOCALIPSIS')
  })

  it('translateEraDescription', () => {
    expect(translateEraDescription('AGE of PATRIARCHS', 'es')).toContain('Desde la creación')
    expect(translateEraDescription('AGE of PATRIARCHS', 'en')).toContain('From creation')
  })

  it('getLocalizedEvent fallback and translation', () => {
    const base = {
      id: '1016',
      slug: 'adam',
      title: 'Adam',
      description: 'Name means red',
      category: '01 - FIRST GENERATION',
      era: 'AGE of PATRIARCHS',
      eraDescription: 'Desde la creación...',
      date: '3899 a.C.',
      year: -3899,
      verse: 'Genesis 2:7',
      imageUrl: null,
    } as any
    const es = getLocalizedEvent(base, 'es')
    expect(es.title).toBe('Adán')
    expect(es._fallback).toBe(false)
    const en = getLocalizedEvent(base, 'en')
    expect(en.title).toBe('Adam')
    // unknown id fallback true for es
    const unknown = { ...base, id: '9999', slug: 'unknown' }
    const fallback = getLocalizedEvent(unknown, 'es')
    expect(fallback._fallback).toBe(true)
    expect(hasTranslation(base, 'es')).toBe(true)
    expect(hasTranslation(unknown, 'es')).toBe(false)
  })
})

describe('LanguageSwitcher', () => {
  it('renders ES | EN and toggles locale', () => {
    const { container } = render(
      <I18nProvider initialLocale="es">
        <LanguageSwitcher />
      </I18nProvider>
    )
    expect(screen.getByText('ES')).toBeInTheDocument()
    expect(screen.getByText('EN')).toBeInTheDocument()
    const esBtn = screen.getByLabelText(/Cambiar a español|Español/i) // initial ES pressed
    const enBtn = screen.getByLabelText(/Cambiar a inglés/i)
    expect(esBtn).toHaveAttribute('aria-pressed', 'true')
    expect(enBtn).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(enBtn)
    // after click, EN should be pressed
    expect(enBtn).toHaveAttribute('aria-pressed', 'true')
  })

  it('has accessible group label', () => {
    render(
      <I18nProvider initialLocale="es">
        <LanguageSwitcher />
      </I18nProvider>
    )
    expect(screen.getByRole('group', { name: /Idioma|Language/i })).toBeInTheDocument()
  })
})
