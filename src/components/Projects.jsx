import React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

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
      className="minimal-card p-8 group flex flex-col md:flex-row gap-8 items-start relative overflow-hidden"
    >
      {/* Animated Glow on Hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-purple-500/10 to-cyan-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

      <div style={{ transform: "translateZ(30px)" }} className="flex-grow relative z-10">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {project.title}
          </h3>
          <a href={project.link} className="text-zinc-400 hover:text-indigo-500 transition-colors" title="Live Link">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
        
        <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed mb-6">
          {project.description}
        </p>
        
        <div className="flex flex-wrap gap-2">
          {project.tags.map((tag, idx) => (
            <span key={idx} className="text-xs font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400 bg-zinc-200/50 dark:bg-zinc-800/80 px-3 py-1 rounded border border-zinc-300/50 dark:border-zinc-700/50">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const Projects = () => {
  const projects = [
    {
      id: 1,
      title: "Tech Insights (MegaBlog)",
      description: "Architected a full-stack CMS with service-oriented logic for secure authentication and CRUD operations. Implemented global state management using Redux Toolkit to optimize data flow across components. Built real-time image preview and SEO-friendly slug generation features for enhanced user experience.",
      tags: ["React", "Redux Toolkit", "Appwrite", "Tailwind CSS"],
      link: "https://tech-insightsdev.vercel.app/"
    },
    {
      id: 2,
      title: "Tech Store (E-commerce)",
      description: "Developed a client-side invoice generation engine using jsPDF, reducing server-side processing overhead by 100%. Engineered a mobile-responsive shopping cart and order management flow with persistent state handling. Integrated custom theme-switching logic for optimal accessibility in light and dark modes.",
      tags: ["React", "jsPDF", "Appwrite", "Tailwind CSS"],
      link: "https://tech-store-snowy-alpha.vercel.app/"
    },
    {
      id: 3,
      title: "Wealth Wise (Fintech)",
      description: "Built a data-driven financial dashboard to visualize and track user expenditures and savings goals. Utilized LocalStorage for high-speed data persistence, ensuring zero-latency transitions for end-users.",
      tags: ["React", "LocalStorage", "Data Visualization"],
      link: "https://welth-wise-alpha.vercel.app/"
    }
  ];

  return (
    <section id="projects" className="py-24 border-b minimal-border relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-black tracking-tighter mb-16"
        >
          Featured <span className="text-gradient">Projects</span>
        </motion.h2>

        <div className="space-y-12" style={{ perspective: 1000 }}>
          {projects.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: idx * 0.2 }}
            >
              <TiltProjectCard project={project} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
