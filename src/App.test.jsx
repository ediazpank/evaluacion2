import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

afterEach(cleanup)

describe('Landing de la empresa', () => {
  it('muestra el título principal', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('muestra las secciones de servicios y contacto', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /Nuestros Servicios/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Contacto/i })).toBeInTheDocument()
  })

  it('muestra la versión desplegada en el pie de página', () => {
    render(<App />)
    expect(screen.getByText(/Versión desplegada:/i)).toBeInTheDocument()
  })
})