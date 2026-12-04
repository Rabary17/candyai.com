import { DocPage, pageMetadata, staticParams } from "@/components/Page";

export const dynamicParams = false;
export function generateStaticParams() { return staticParams("es"); }
export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }) {
  return pageMetadata("es", (await params).slug);
}
export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  return <DocPage lang="es" slug={(await params).slug} />;
}
