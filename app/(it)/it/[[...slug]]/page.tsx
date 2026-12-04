import { DocPage, pageMetadata, staticParams } from "@/components/Page";

export const dynamicParams = false;
export function generateStaticParams() { return staticParams("it"); }
export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }) {
  return pageMetadata("it", (await params).slug);
}
export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  return <DocPage lang="it" slug={(await params).slug} />;
}
