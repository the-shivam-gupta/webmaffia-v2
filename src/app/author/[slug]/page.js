import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogListItem from "@/components/BlogListItem";
import JsonLd from "@/components/JsonLd";
import { buildAlternates } from "@/lib/blog-seo";
import { t } from "@/lib/dictionaries";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/schema";
import { getAuthorBySlug, getAuthors } from "@/lib/strapiPage";

export const dynamicParams = true;

export async function generateStaticParams() {
    const authors = await getAuthors();
    return authors.map((author) => ({ slug: author.slug }));
}

function getInitials(name) {
    return String(name ?? "")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("");
}

function getAuthorDescription(author) {
    if (author.bio?.trim()) return author.bio.trim();

    const role = author.designation
        ? t("author.roleAtWebmaffia", { designation: author.designation })
        : t("author.roleDefault");
    return t("author.metaDescription", { name: author.name, role });
}

export async function generateMetadata({ params }) {
    const { slug } = await params;

    const author = await getAuthorBySlug(slug);

    if (!author) {
        return { title: t("author.metaFallbackTitle") };
    }

    return {
        title: t("author.metaTitle", { name: author.name }),
        description: getAuthorDescription(author),
        alternates: buildAlternates({ path: `/author/${author.slug}` }),
    };
}

export default async function AuthorPage({ params }) {
    const { slug } = await params;

    const author = await getAuthorBySlug(slug);

    if (!author) {
        notFound();
    }

    const { blogs } = author;
    const avatarUrl = author.profileImage?.url;
    const postCount = blogs.length;
    const authorUrl = `${SITE_URL}/author/${author.slug}`;

    const personSchema = {
        "@context": "https://schema.org",
        "@type": "Person",
        "@id": `${authorUrl}#person`,
        name: author.name,
        url: authorUrl,
        ...(author.designation ? { jobTitle: author.designation } : {}),
        ...(author.bio?.trim() ? { description: author.bio.trim() } : {}),
        ...(avatarUrl ? { image: avatarUrl } : {}),
        worksFor: { "@type": "Organization", name: "WebMaffia", url: `${SITE_URL}/` },
    };

    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: t("breadcrumb.home"), path: "/" },
        { name: t("breadcrumb.blog"), path: "/blog" },
        { name: author.name, path: `/author/${author.slug}` },
    ]);

    return (
        <main className="wrapper">
            <JsonLd data={personSchema} />
            <JsonLd data={breadcrumbSchema} />
            <div className="author_page">
                <section className="author_hero">
                    <div className="author_avatar">
                        {avatarUrl ? (
                            <Image
                                src={avatarUrl}
                                alt={author.profileImage?.alternativeText || author.name}
                                fill
                                sizes="(max-width: 900px) 40vw, 20rem"
                                className="author_avatar_img"
                                priority
                            />
                        ) : (
                            <span aria-hidden="true">{getInitials(author.name)}</span>
                        )}
                    </div>
                    <div className="author_info">
                        <span className="author_label">{t("author.label")}</span>
                        <h1>{author.name}</h1>
                        {author.designation ? (
                            <div className="author_designation">{author.designation}</div>
                        ) : null}
                        {author.bio?.trim() ? <p className="author_bio">{author.bio.trim()}</p> : null}
                        <div className="author_count">
                            {postCount}{" "}
                            {t(postCount === 1 ? "author.articleOne" : "author.articleMany")}
                        </div>
                    </div>
                </section>

                <section className="our_blog author_posts">
                    <h2 className="h5 author_posts_title">
                        {t("author.postsTitle", { name: author.name })}
                    </h2>
                    {postCount > 0 ? (
                        <div className="other_blogs">
                            {blogs.map((blog) => (
                                <BlogListItem key={blog.id} post={blog} />
                            ))}
                        </div>
                    ) : (
                        <p className="author_empty">
                            {t("author.emptyBefore")}{" "}
                            <Link href={"/blog"} className="link">
                                {t("author.emptyLink")}
                            </Link>
                            .
                        </p>
                    )}
                </section>
            </div>
        </main>
    );
}
