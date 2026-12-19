import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://blackwhiteaiphoto.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Black and White AI Photo Trend — Free Editorial Portrait Generator & Viral Prompts",
    template: "%s | BlackWhiteAIPhoto",
  },
  description:
    "Create the viral Facebook & Instagram Black and White AI photo trend in seconds. Free browser monochrome editorial portrait generator with name typography + copy-paste ChatGPT & Gemini prompts.",
  keywords: [
    "black and white ai photo trend",
    "ai black and white photo trend",
    "black and white ai photo trend prompt",
    "chatgpt black and white photo prompt",
    "how to do the ai photo trend on facebook",
    "facebook ai photo trend",
    "black and white portrait generator",
    "editorial monochrome portrait maker",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "BlackWhiteAIPhoto",
    title:
      "Black and White AI Photo Trend — Free Studio Portrait Generator & Prompts",
    description:
      "Turn any selfie into a dramatic high-contrast monochrome editorial portrait for Facebook & Instagram. Instant free browser studio + viral face-locking ChatGPT & Gemini prompts.",
    images: [
      {
        url: "/samples/hero-editorial.jpg",
        width: 960,
        height: 1280,
        alt: "Black and White AI Editorial Portrait Trend Example",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Black and White AI Photo Trend — Free Generator & Viral Prompts",
    description:
      "Instant free monochrome editorial portrait studio + face-locking ChatGPT & Gemini prompts for the viral Facebook B&W photo trend.",
    images: ["/samples/hero-editorial.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "BlackWhiteAIPhoto Studio",
      url: SITE_URL,
      applicationCategory: "PhotographyApplication",
      operatingSystem: "Any",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description:
        "Free online monochrome editorial portrait studio and viral ChatGPT/Gemini prompt builder for the Black and White AI photo trend on Facebook and Instagram.",
    },
    {
      "@type": "HowTo",
      name: "How to Do the Black and White AI Photo Trend on Facebook",
      step: [
        {
          "@type": "HowToStep",
          name: "Pick a Clear Front-Facing Selfie",
          text: "Choose a natural head-and-shoulders selfie with clear lighting and no sunglasses.",
        },
        {
          "@type": "HowToStep",
          name: "Style Instantly or Copy a Viral Prompt",
          text: "Use the free Instant B&W Studio for high-contrast editorial lighting and name typography, or copy a tailored face-locking prompt into ChatGPT or Google Gemini.",
        },
        {
          "@type": "HowToStep",
          name: "Export in 4:5 or 1:1 and Share",
          text: "Download your unwatermarked HD PNG portrait and post it to Facebook, Instagram, or TikTok.",
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is the Black and White AI photo trend on Facebook?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The Black and White AI photo trend transforms everyday selfies into dramatic high-contrast monochrome editorial portraits featuring Rembrandt side lighting, deep black backgrounds, subtle film grain, and optional minimalist name typography.",
          },
        },
        {
          "@type": "Question",
          name: "How do I do the Black and White AI photo trend for free?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Upload your selfie to our free Instant B&W Studio for zero-watermark browser processing, or copy a face-locking prompt from our Viral Prompt Builder into ChatGPT or Google Gemini.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorant.variable} ${jetbrains.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-[#08080a] font-sans text-zinc-100 antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
