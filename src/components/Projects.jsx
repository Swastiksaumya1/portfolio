import { useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { dbService, checkAppwriteConfig } from '../lib/appwrite';

const DEFAULT_PROJECTS = [
  {
    $id: "default-1",
    title: "Tech Insights (MegaBlog)",
    description: "Architected a full-stack CMS with service-oriented logic for secure authentication and CRUD operations. Implemented global state management using Redux Toolkit to optimize data flow across components. Built real-time image preview and SEO-friendly slug generation features for enhanced user experience.",
    tags: ["React", "Redux Toolkit", "Appwrite", "Tailwind CSS"],
    link: "https://tech-insightsdev.vercel.app/"
  },
  {
    $id: "default-2",
    title: "Tech Store (E-commerce)",
    description: "Developed a client-side invoice generation engine using jsPDF, reducing server-side processing overhead by 100%. Engineered a mobile-responsive shopping cart and order management flow with persistent state handling. Integrated custom theme-switching logic for optimal accessibility in light and dark modes.",
    tags: ["React", "jsPDF", "Appwrite", "Tailwind CSS"],
    link: "https://tech-store-snowy-alpha.vercel.app/"
  },
  {
    $id: "default-3",
    title: "Wealth Wise (Fintech)",
    description: "Built a data-driven financial dashboard to visualize and track user expenditures and savings goals. Utilized LocalStorage for high-speed data persistence, ensuring zero-latency transitions for end-users.",
    tags: ["React", "LocalStorage", "Data Visualization"],
    link: "https://welth-wise-alpha.vercel.app/"
  }
];

// Shimmering Skeleton Screen Component
const ProjectSkeleton = () => (
  <div className="minimal-card p-8 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden animate-pulse">
    <div className="grow w-full">
      <div className="flex justify-between items-start mb-4">
        {/* Title skeleton */}
        <div className="h-7 w-2/3 bg-zinc-200 dark:bg-zinc-800 rounded-lg"></div>
        {/* Link skeleton */}
        <div className="h-6 w-6 bg-zinc-200 dark:bg-zinc-800 rounded-full"></div>
      </div>
      {/* Description skeletons */}
      <div className="space-y-2 mb-6">
        <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded"></div>
        <div className="h-4 w-5/6 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
        <div className="h-4 w-4/5 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
      </div>
      {/* Tags skeletons */}
      <div className="flex flex-wrap gap-2">
        <div className="h-6 w-16 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
        <div className="h-6 w-20 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
        <div className="h-6 w-14 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
      </div>
    </div>
  </div>
);

const TiltProjectCard = ({ project }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateY,
        rotateX,
        transformStyle: "preserve-3d",
      }}
      className="minimal-card p-8 group flex flex-col md:flex-row gap-8 items-center md:items-start relative overflow-hidden"
    >
      {/* Animated Glow on Hover */}
      <div className="absolute inset-0 bg-linear-to-r from-indigo-500/0 via-purple-500/10 to-cyan-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

      {project.imageUrl && (
        <div style={{ transform: "translateZ(20px)" }} className="w-full md:w-64 lg:w-72 h-44 rounded-lg overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-800/80 relative z-10 bg-zinc-100 dark:bg-zinc-950">
          <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
        </div>
      )}

      <div style={{ transform: "translateZ(30px)" }} className="grow relative z-10 w-full">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {project.title}
          </h3>
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-indigo-500 transition-colors"
              title="Live Link"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>
        
        <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed mb-6">
          {project.description}
        </p>
        
        <div className="flex flex-wrap gap-2">
          {(project.tags || []).map((tag, idx) => (
            <span
              key={idx}
              className="text-xs font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400 bg-zinc-200/50 dark:bg-zinc-800/80 px-3 py-1 rounded border border-zinc-300/50 dark:border-zinc-700/50"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUsingFallback, setIsUsingFallback] = useState(false);
  const [selectedTag, setSelectedTag] = useState('All');

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      if (!checkAppwriteConfig()) {
        setProjects(DEFAULT_PROJECTS);
        setIsUsingFallback(true);
        setLoading(false);
        return;
      }

      try {
        const fetched = await dbService.listProjects();
        if (fetched && fetched.length > 0) {
          setProjects(fetched);
          setIsUsingFallback(false);
        } else {
          setProjects(DEFAULT_PROJECTS);
          setIsUsingFallback(true);
        }
      } catch (error) {
        console.error("Dynamic projects fetching failed, using fallback:", error);
        if (error.code === 401 || error.code === 403) {
          console.warn("Appwrite Database TIP: This is likely a permission issue. Go to your Appwrite Console -> Database -> portfolio Collection -> Settings, add the role 'Any', and tick 'Read' permission so guest visitors can view projects!");
        } else if (error.code === 404) {
          console.warn("Appwrite Database TIP: Collection 'portfolio' not found. Ensure you have created the collection in your Appwrite console and that its ID matches VITE_APPWRITE_PROJECTS_COLLECTION_ID.");
        }
        setProjects(DEFAULT_PROJECTS);
        setIsUsingFallback(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // Compute unique tags for filters
  const allTags = ['All', ...new Set(projects.flatMap(p => p.tags || []))];

  const filteredProjects = selectedTag === 'All'
    ? projects
    : projects.filter(p => p.tags && p.tags.includes(selectedTag));

  return (
    <section id="projects" className="py-24 border-b minimal-border relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-black tracking-tighter"
          >
            Featured <span className="text-gradient">Projects</span>
          </motion.h2>

          {isUsingFallback && (
            <span className="text-zinc-500 dark:text-zinc-500 text-xs font-light tracking-wide flex items-center gap-1.5 self-start md:self-auto">
              <svg className="w-3.5 h-3.5 text-indigo-500/80 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Displaying local offline fallback cards
            </span>
          )}
        </div>

        {/* Dynamic Tag Filter Controls */}
        <div className="flex flex-wrap gap-2 mb-10">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                selectedTag === tag
                  ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.3)]'
                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="space-y-12" style={{ perspective: 1000 }}>
          <AnimatePresence mode="popLayout">
            {loading ? (
              [1, 2, 3].map((n) => (
                <motion.div
                  key={`skeleton-${n}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <ProjectSkeleton />
                </motion.div>
              ))
            ) : (
              filteredProjects.map((project, idx) => (
                <motion.div
                  key={project.$id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                  viewport={{ once: true, margin: "-50px" }}
                >
                  <TiltProjectCard project={project} />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default Projects;
