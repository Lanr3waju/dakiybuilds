import '@testing-library/jest-dom'
import { describe, test, expect } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { DakiyXLogo } from '@/components/dakiyx/ui/DakiyXLogo'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'

jest.mock('@vercel/analytics', () => ({
  track: jest.fn(),
}))

jest.mock('@/app/components/homepage/RequestDemoModal', () => function MockRequestDemoModal() {
  return <dialog id="request_demo_modal" />
})

describe('DakiyX Core Brand & DakiyBuilds Banner UI', () => {
  test('renders text-based DakiyX logo with subtitle when enabled', () => {
    render(<DakiyXLogo showSubtitle size="lg" />)
    expect(screen.getByText('Dakiy')).toBeTruthy()
    expect(screen.getByText('X')).toBeTruthy()
    expect(screen.getByText('Global Construction Exchange')).toBeTruthy()
  })

  test('renders DakiyBuilds Request a Demo banner on DakiyX', () => {
    render(<DakiyBuildsBanner variant="card" />)
    expect(screen.getByText(/Manage your construction projects with DakiyBuilds/i)).toBeTruthy()
    expect(screen.getByRole('button', { name: /Request a Demo Now/i })).toBeTruthy()
  })
})
