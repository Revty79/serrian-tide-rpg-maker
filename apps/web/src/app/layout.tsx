import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Serrian Tide RPG Maker",
  description: "A new home for shared worlds and adventures. Project foundation V0.0.0.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
