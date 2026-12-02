import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { buildAlternates } from "@/lib/blog-seo";
import { t } from "@/lib/dictionaries";
import { buildBreadcrumbSchema } from "@/lib/schema";
import { getAuthors } from "@/lib/strapiPage";

export function generateMetadata() {
    return {
        title: t("meta.authors.title"),
        description: t("meta.authors.description"),
        alternates: buildAlternates({ path: "/author" }),
        robots: {
            index: false,
            follow: false,
        },
    };
}

function getInitials(name) {
    return String(name ?? "")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("");
}

export default async function AuthorsPage() {
    // Authors with no published articles are not listed.
    const authors = (await getAuthors()).filter((author) => author.blogs.length > 0);

    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: t("breadcrumb.home"), path: "/" },
        { name: t("breadcrumb.authors"), path: "/author" },
    ]);

    return (
        <main className="wrapper">
            <JsonLd data={breadcrumbSchema} />
            <div className="author_page">
                <section className="author_list_hero">
                    <span className="author_label">{t("author.listLabel")}</span>
                    <h1>{t("author.listTitle")}</h1>
                </section>

                <section className="author_grid">
                    {authors.map((author) => {
                        const count = author.blogs.length;
                        const avatarUrl = author.profileImage?.url;

                        return (
                            <Link
                                key={author.id}
                                href={`/author/${author.slug}`}
                                className="author_card"
                            >
                                <div className="author_avatar">
                                    {avatarUrl ? (
                                        <Image
                                            src={avatarUrl}
                                            alt={author.profileImage?.alternativeText || author.name}
                                            fill
                                            sizes="(max-width: 900px) 40vw, 20rem"
                                            className="author_avatar_img"
                                        />
                                    ) : (
                                        <span aria-hidden="true">{getInitials(author.name)}</span>
                                    )}
                                </div>
                                <div className="author_card_info">
                                    <div className="h5">{author.name}</div>
                                    {author.designation ? (
                                        <div className="author_designation">{author.designation}</div>
                                    ) : null}
                                    <span className="blog_read_more">
                                        {count}{" "}
                                        {t(count === 1 ? "author.articleOneUpper" : "author.articleManyUpper")}
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </section>
            </div>
        </main>
    );
}
