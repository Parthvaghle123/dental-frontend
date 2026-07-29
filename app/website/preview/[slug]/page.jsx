import PublicWebsiteRenderer from "@/components/website/Renderer";

export const dynamic = "force-dynamic";

export default async function PreviewWebsitePage({ params }) {
  // params is a Promise in Next.js 15+
  const resolvedParams = await params;
  
  // params.slug matches the dynamic route folder [slug]
  return <PublicWebsiteRenderer subdomain={resolvedParams.slug} preview={true} />;
}
