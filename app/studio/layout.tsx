import type { Metadata } from "next";

// Yönetim paneli arama motorlarında listelenmemeli.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
