
// This root layout is a pass-through component.
// The actual layouts are defined in route groups like (main) and (admin).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
