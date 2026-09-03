import {
  Roboto,
  Plus_Jakarta_Sans,
} from 'next/font/google'

// Self-hosted via next/font instead of a CSS @import to Google Fonts.
// The @import approach is a render-blocking external request that can
// silently fail depending on build/network conditions, with no error
// shown, causing a silent fallback to the browser's default font. This
// is what caused the pricing numbers (and headings) to render in a
// plain system font. next/font downloads and self-hosts at build
// time, so there's no runtime network dependency and no silent
// fallback.

export const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
})

export const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
})

// export const fascinate = Fascinate({
//   subsets: ['latin'],
//   weight: ['400'],
//   variable: '--font-fascinate',
//   display: 'swap',
// })

// export const bigShouldersDisplay = Big_Shoulders_Display({
//   subsets: ['latin'],
//   weight: ['500', '700', '800', '900'],
//   variable: '--font-shoulders',
//   display: 'swap',
// })

export const fontVariables = [
  roboto.variable,
  plusJakarta.variable,
  // fascinate.variable,
  // bigShouldersDisplay.variable,
].join(' ')
