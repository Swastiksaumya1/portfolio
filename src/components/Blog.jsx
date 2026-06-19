import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { dbService, checkAppwriteConfig } from '../lib/appwrite';

const DEFAULT_POSTS = [
  {
    $id: "post-1",
    title: "Migrating to Tailwind CSS v4 in React Applications",
    slug: "migrating-tailwind-v4",
    content: `Tailwind CSS v4 introduces a brand-new CSS-first architecture. In this article, we explore the major shifts in configuration, how to handle manually toggled dark mode, and optimizations in bundle size.

## Key Changes in Tailwind v4
* **CSS-First Configuration**: The legacy \`tailwind.config.js\` is deprecated. Configuration is now managed directly inside your main CSS stylesheet.
* **Deprecation of @apply in JavaScript**: Styling configurations now map natively inside CSS rules.
* **Canonical Classes**: Several common utility classes have been updated. For example, \`flex-grow\` has been streamlined to \`grow\`, and gradients use \`bg-linear-to-*\` instead of \`bg-gradient-to-*\`.

### Setting up Manual Dark Mode
To implement manual theme toggling via class attributes, add the custom variant in your CSS:
\`\`\`css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
\`\`\`
This lets you dynamically toggle dark classes on elements by adding \`class="dark"\` to your root node.`,
    publishedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    $id: "post-2",
    title: "Building Dynamic Real-Time Portals with Appwrite",
    slug: "dynamic-portals-appwrite",
    content: `Appwrite is an open-source Backend-as-a-Service (BaaS) that simplifies building single-page applications. This post walks through setting up databases, managing collection permissions, and handling offline fallbacks.

## Appwrite Security & Permissions
One of the most common configuration errors when building portfolios is forgetting to grant **Guest (role: Any) Read permissions** on collections like projects and profile fields. 

Without this permission:
1. Authenticated users (like the logged-in admin) can fetch data successfully.
2. Anonymous visitors (guests) will encounter a \`401/403 Permission Denied\` exception.
3. The frontend must catch this error and gracefully load local fallback records to prevent a total crash.

### Implementing Guest Access
Always configure permissions in the Appwrite Console under the settings of each collection:
* **Projects & Skills**: Add \`Any\` with \`Read\` permission.
* **Inbox Messages**: Add \`Any\` with \`Create\` permission (keep Read unchecked for confidentiality).`,
    publishedAt: new Date(Date.now() - 86400000 * 10).toISOString()
  }
];

// --- Lightweight markdown-to-HTML parser ---
// 1. parseMarkdown: Accept raw text with standard markdown syntax.
// 2. Step A: Convert fenced code blocks (```) to HTML `<pre>` tags styled as a code window.
// 3. Step B: Convert inline code snippets (`) to styled `<code>` nodes.
// 4. Step C: Parse headers: '##' translates to H3 sub-titles, '#' translates to H2 titles.
// 5. Step D: Parse asterisk or hyphen bullet lines into styled `<li>` nodes.
// 6. Step E: Target text inside double asterisks (**) and replace it with HTML `<strong>` text.
// 7. Step F: Match markdown link format [Title](Url) and transform into secure `<a>` tags.
// 8. Step G: Split remaining text by empty lines into block paragraphs, formatting text breaks.
const parseMarkdown = (text) => {
  if (!text) return '';
  let html = text;
  
  // Convert code blocks
  html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
    return `<pre class="bg-zinc-900 text-zinc-100 p-4 rounded-xl overflow-x-auto my-5 border border-zinc-800 font-mono text-xs leading-relaxed"><code>${code.trim()}</code></pre>`;
  });
  
  // Convert inline code
  html = html.replace(/`([^`]+)`/g, '<code class="bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded text-indigo-500 font-mono text-sm">$1</code>');
  
  // Convert headers
  html = html.replace(/^## (.*$)/gim, '<h3 class="text-xl font-bold text-zinc-950 dark:text-zinc-50 mt-8 mb-3 border-b border-zinc-200 dark:border-zinc-800 pb-1.5">$1</h3>');
  html = html.replace(/^# (.*$)/gim, '<h2 class="text-2xl font-black text-zinc-950 dark:text-zinc-50 mt-10 mb-4">$1</h2>');
  
  // Convert lists
  html = html.replace(/^\* (.*$)/gim, '<li class="list-disc ml-6 my-2 text-zinc-700 dark:text-zinc-300 font-light">$1</li>');
  html = html.replace(/^- (.*$)/gim, '<li class="list-disc ml-6 my-2 text-zinc-700 dark:text-zinc-300 font-light">$1</li>');
  
  // Convert bold
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  
  // Convert links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-indigo-500 hover:text-indigo-400 font-medium underline">$1</a>');
  
  // Convert paragraphs
  const paragraphs = html.split(/\n\n+/);
  return paragraphs.map(p => {
    const trimmed = p.trim();
    if (trimmed.startsWith('<pre') || trimmed.startsWith('<h') || trimmed.startsWith('<li')) {
      return p;
    }
    return `<p class="my-4 text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">${p.replace(/\n/g, '<br/>')}</p>`;
  }).join('');
};

// --- Blog Component ---
// 1. Blog: Renders published articles dynamically fetched from Appwrite.
// 2. Employs local state arrays for list rendering, loaders, and selected active modal articles.
// 3. Fallback logic: If Appwrite collections are unconfigured or fail to respond, falls back to local default articles.
const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePost, setActivePost] = useState(null);
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  // 1. Trigger backend request upon component mounting.
  // 2. Checks Appwrite credentials configuration. If not configured, loads local default articles immediately.
  // 3. If configured: Calls dbService.listBlogPosts() to fetch published blog documents.
  // 4. On successful load: Sorts them chronologically and updates state.
  // 5. On failure/error: Logs exception and defaults safely to local fallbacks.
  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      if (!checkAppwriteConfig()) {
        setPosts(DEFAULT_POSTS);
        setIsUsingFallback(true);
        setLoading(false);
        return;
      }
      try {
        const fetched = await dbService.listBlogPosts();
        if (fetched && fetched.length > 0) {
          setPosts(fetched.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)));
          setIsUsingFallback(false);
        } else {
          setPosts(DEFAULT_POSTS);
          setIsUsingFallback(true);
        }
      } catch (error) {
        console.error("Dynamic blog posts fetching failed:", error);
        setPosts(DEFAULT_POSTS);
        setIsUsingFallback(true);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  return (
    <section id="blog" className="py-24 border-b minimal-border relative overflow-hidden">
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-black tracking-tighter"
          >
            Articles & <span className="text-gradient">Insights</span>
          </motion.h2>
          
          {isUsingFallback && (
            <span className="text-zinc-500 text-xs font-light tracking-wide flex items-center gap-1.5 self-start md:self-auto">
              <svg className="w-3.5 h-3.5 text-indigo-500/80 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Displaying local default articles
            </span>
          )}
        </div>

        {loading ? (
          <div className="space-y-6">
            {[1, 2].map((n) => (
              <div key={n} className="minimal-card p-8 animate-pulse space-y-4">
                <div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
                <div className="h-7 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
                <div className="h-4 w-5/6 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {posts.map((post, index) => (
              <motion.div
                key={post.$id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => setActivePost(post)}
                className="minimal-card p-8 cursor-pointer hover:border-indigo-500/50 group transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-purple-500/5 to-cyan-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                
                <div className="relative z-10">
                  <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-3">
                    {new Date(post.publishedAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  <h3 className="text-2xl font-bold tracking-tight mb-4 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-zinc-500 dark:text-zinc-400 font-light leading-relaxed mb-6 line-clamp-3">
                    {post.content.replace(/[#*`[\]]/g, '').slice(0, 180)}...
                  </p>
                  <span className="text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-widest group-hover:translate-x-1.5 transition-transform inline-flex items-center gap-1.5">
                    Read Article
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* FULL ARTICLE MODAL OVERLAY */}
      <AnimatePresence>
        {activePost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-md flex justify-center items-start overflow-y-auto p-4 md:p-10"
          >
            <motion.div
              initial={{ scale: 0.95, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 30 }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 max-w-3xl w-full rounded-2xl shadow-2xl p-6 md:p-12 relative my-10 overflow-hidden"
            >
              {/* Back / Close button */}
              <div className="flex justify-between items-center mb-8 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <button
                  onClick={() => setActivePost(null)}
                  className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors flex items-center gap-2 text-sm font-medium cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to Insights
                </button>
                <button
                  onClick={() => setActivePost(null)}
                  className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                  title="Close Article"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Title & Metadata */}
              <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-3">
                {new Date(activePost.publishedAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
              <h1 className="text-3xl md:text-4xl font-black tracking-tighter mb-8 leading-tight text-zinc-950 dark:text-zinc-50">
                {activePost.title}
              </h1>

              {/* Body Content */}
              <div
                className="prose dark:prose-invert max-w-none text-zinc-800 dark:text-zinc-300"
                dangerouslySetInnerHTML={{ __html: parseMarkdown(activePost.content) }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Blog;
