import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { BrandProvider } from "@/components/BrandContext";
import { getSiteMedia } from "@/lib/media-store";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const media = await getSiteMedia();
  return {
    title: "SAPT.CHITRA",
    description: "Architecture and Spatial photographer based in Ahmedabad, India",
    icons: {
      icon: media.brand.faviconImage,
      apple: media.brand.faviconImage,
    },
    openGraph: {
      siteName: "SAPT.CHITRA",
      title: "SAPT.CHITRA",
      description:
        "Architecture and Spatial photographer based in Ahmedabad, India",
      type: "website",
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const media = await getSiteMedia();
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#3a3a3a] font-sans">
        <BrandProvider logoImage={media.brand.logoImage}>
          {children}
        </BrandProvider>
      </body>
    </html>
  );
}
