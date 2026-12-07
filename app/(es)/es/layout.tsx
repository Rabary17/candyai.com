import "../../globals.css";
import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { metadataBase: new URL(SITE_URL), icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/brand/favicon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", type: "image/png", sizes: "192x192" }], apple: "/apple-icon.png" } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="es">{children}</Shell>;
}
