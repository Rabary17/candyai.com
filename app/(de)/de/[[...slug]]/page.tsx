import { DocPage, pageMetadata, staticParams } from "@/components/Page";

export const dynamicParams = false;
export function generateStaticParams() { return staticParams("de"); }
export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }) {
  return pageMetadata("de", (await params).slug);
}
export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  return <DocPage lang="de" slug={(await params).slug} />;
}
