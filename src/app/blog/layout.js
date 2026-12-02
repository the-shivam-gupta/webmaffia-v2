import { t } from "@/lib/dictionaries";

export function generateMetadata() {
  return {
    title: t("meta.blog.title"),
    description: t("meta.blog.description"),
  };
}

export default function BlogLayout({ children }) {
  return children;
}
