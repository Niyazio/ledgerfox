import { Link, useParams } from "react-router";
import { Wordmark } from "../components/Layout";
import { AdSense } from "../components/Ads";
import { POSTS, longDate, mdToHtml, postBySlug, readMinutes } from "@shared/blog";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <AdSense />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="text-lg"><Wordmark iconClass="h-8 w-8" /></Link>
        <a href="/register" className="rounded-lg bg-brand-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-brand-800">Start free trial</a>
      </div>
      {children}
      <footer className="mt-12 border-t border-[var(--border)] pt-6 text-xs muted">
        General information, not tax advice. · <Link className="underline" to="/blog">All guides</Link> · <Link className="underline" to="/">Foxlator</Link> · <Link className="underline" to="/download">Download</Link> · <Link className="underline" to="/privacy">Privacy</Link>
      </footer>
    </div>
  );
}

export function BlogIndex() {
  return (
    <Shell>
      <h1 className="mt-8 text-3xl font-semibold tracking-tight">GST guides for small business</h1>
      <p className="mt-2 muted">Plain-English guides to GST invoices, returns, input tax credit and HSN codes, with worked examples.</p>
      <ul className="mt-8 space-y-4">
        {POSTS.map((p) => (
          <li key={p.slug} className="card p-5">
            <Link to={`/blog/${p.slug}`} className="text-lg font-semibold hover:underline">{p.title}</Link>
            <p className="mt-1 text-sm muted">{p.description}</p>
            <p className="mt-2 text-xs muted">{longDate(p.updated)} · {readMinutes(p)} min read</p>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

export function BlogPost() {
  const { slug = "" } = useParams();
  const post = postBySlug(slug);
  if (!post) {
    return (
      <Shell>
        <h1 className="mt-8 text-2xl font-semibold">Guide not found</h1>
        <p className="mt-2 muted">It may have moved. <Link className="underline" to="/blog">See all guides</Link>.</p>
      </Shell>
    );
  }
  const others = POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  return (
    <Shell>
      <nav className="mt-8 text-sm muted" aria-label="Breadcrumb"><Link className="hover:underline" to="/">Foxlator</Link> › <Link className="hover:underline" to="/blog">Blog</Link></nav>
      <article>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{post.title}</h1>
        <p className="mt-2 text-sm muted">Updated {longDate(post.updated)} · {readMinutes(post)} min read · By Niyazio</p>
        {/* Our own articles (src/shared/blog.ts); mdToHtml escapes all text. */}
        <div className="article mt-6" dangerouslySetInnerHTML={{ __html: mdToHtml(post.body) }} />
      </article>
      <div className="card mt-10 p-6">
        <h2 className="text-lg font-semibold">Make GST invoices and returns the easy way</h2>
        <p className="mt-1 text-sm muted">Foxlator does GST invoices, stock, banking and GSTR-1 / GSTR-3B preparation for small businesses. Windows, Mac, Android and web.</p>
        <a href="/register" className="mt-4 inline-block rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">Start a 30-day free trial</a>
      </div>
      <h2 className="mt-10 text-lg font-semibold">More GST guides</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {others.map((p) => <li key={p.slug}><Link className="text-brand-700 hover:underline dark:text-brand-300" to={`/blog/${p.slug}`}>{p.title}</Link></li>)}
      </ul>
    </Shell>
  );
}
