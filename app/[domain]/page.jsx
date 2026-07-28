import PublicWebsiteRenderer from "@/components/website/Renderer";

export default async function DomainPage({ params }) {
  // params is a Promise in Next.js 15+
  const resolvedParams = await params;
  
  // Extract subdomain from the domain (e.g. abc.dentcare360.in -> abc)
  // Our middleware rewrites to /[domain], so params.domain could be either "abc.dentcare360.in" 
  // or just "abc" depending on exactly how it's matched, but we can safely split.
  let domain = resolvedParams.domain || "";
  let subdomain = domain;
  
  if (domain.includes(".")) {
    subdomain = domain.split(".")[0];
  }

  return <PublicWebsiteRenderer subdomain={subdomain} />;
}
