// Root layout — minimal passthrough for next-intl [locale] routing.
// The real layout (html/body/fonts/providers) lives in app/[locale]/layout.tsx.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function RootLayout({ children }: { children: React.ReactNode }): any {
  return children;
}
