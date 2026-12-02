"use client";

import { useRouter } from "next/navigation";
import BlogCategorySelect from "@/components/BlogCategorySelect";

export default function BlogSearch({ defaultValue = "", category = "", categories = [] }) {
  const router = useRouter();
  const blogPath = "/blog";

  // A plain GET form sends every field, even empty ones, which leaves URLs
  // like /blog?q=&category= after picking "All categories". Build the URL here
  // instead and only keep the filters that have a value.
  const handleSubmit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    // The Search button / Enter (they carry a submitter) do nothing while the
    // field is empty. The category dropdown submits without a submitter, so
    // picking a category (or "All categories") still navigates.
    const isEmptySearch = !String(data.get("q") ?? "").trim();
    if (event.nativeEvent.submitter && isEmptySearch) return;
    const params = new URLSearchParams();
    for (const name of ["q", "category"]) {
      const value = String(data.get(name) ?? "").trim();
      if (value) params.set(name, value);
    }
    const query = params.toString();
    router.push(query ? `${blogPath}?${query}` : blogPath);
  };

  return (
    <form
      className="blog_search"
      action={blogPath}
      method="get"
      role="search"
      onSubmit={handleSubmit}
    >
      <div className="blog_search_bar">
        <div className="blog_search_field">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          {/* Uncontrolled + defaultValue only applies on mount, so key it on the
              URL's query: "Clear search" / back / forward then reset the field. */}
          <input
            key={defaultValue}
            type="search"
            name="q"
            defaultValue={defaultValue}
            placeholder="Search articles"
            aria-label="Search articles"
            autoComplete="off"
          />
        </div>
        <button type="submit">Search</button>
      </div>
      {categories.length ? <BlogCategorySelect key={category} categories={categories} value={category} /> : null}
    </form>
  );
}
