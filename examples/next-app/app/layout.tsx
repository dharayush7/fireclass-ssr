import type { ReactNode } from "react";

export const metadata = {
  title: "Fireclass SSR Example",
  description: "Next.js App Router + firebase-admin via @dharayush7/fireclass-ssr",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
