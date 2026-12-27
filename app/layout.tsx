import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Enlight Gurukul — Learn with clarity",
  description: "Your next chapter starts here. Learn, practice, and grow with expert-led courses, free lessons, test series, and exam resources.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
