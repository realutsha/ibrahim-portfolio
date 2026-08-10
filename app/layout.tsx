import type { Metadata, Viewport } from "next";
import { Albert_Sans, Fragment_Mono } from "next/font/google";
import "./globals.css";

const albertSans = Albert_Sans({
  subsets: ["latin"],
  variable: "--font-albert-sans",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const fragmentMono = Fragment_Mono({
  subsets: ["latin"],
  variable: "--font-fragment-mono",
  display: "swap",
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Ibrahim Khalil Manik — Software Engineering Student",
  description:
    "Passionate and detail-oriented software engineering student focused on problem solving and building efficient, user-focused software solutions.",
  authors: [{ name: "Ibrahim Khalil Manik" }],
  keywords: [
    "Ibrahim Khalil Manik",
    "Software Engineer",
    "Software Engineering Student",
    "Portfolio",
    "Creative Developer",
    "Problem Solving",
  ],
  openGraph: {
    title: "Ibrahim Khalil Manik — Software Engineering Student",
    description:
      "Passionate and detail-oriented software engineering student focused on problem solving and building efficient, user-focused software solutions.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#edf5ff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${albertSans.variable} ${fragmentMono.variable} bg-[#edf5ff] text-[#090e17] antialiased`}
    >
      <body className="min-h-screen bg-[#edf5ff] font-sans selection:bg-[#2563eb] selection:text-white">
        {children}
      </body>
    </html>
  );
}
