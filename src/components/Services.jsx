import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { dbService } from '../lib/appwrite';

const DEFAULT_SERVICES = [
  {
    title: "Frontend Engineering",
    description: "Building responsive single-page portals using React, state-management frameworks (Redux Toolkit), and smooth layout flows.",
    iconName: "frontend",
    accentColor: "indigo"
  },
  {
    title: "API & Backend Integration",
    description: "Architecting document databases, real-time channels, and secure CRUD control interfaces powered by Appwrite or Firebase setups.",
    iconName: "backend",
    accentColor: "purple"
  },
  {
    title: "Performance Optimization",
    description: "Delivering fast Lighthouse page speeds, local browser caching, responsive asset scaling, and SEO-friendly slug routes.",
    iconName: "speed",
    accentColor: "cyan"
  }
];

const ServiceIcon = ({ type }) => {
  if (type === 'frontend') {
    return (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    );
  }
  if (type === 'backend') {
    return (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
      </svg>
    );
  }
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
};

const Services = () => {
  const [services, setServices] = useState(DEFAULT_SERVICES);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        // Fallback checks inside listExperience/listEducation wrapper
        // If we want a separate collection for services in the future, we can list it.
        // For now, let's try to query 'services' collection if it exists, or catch error and use fallbacks.
        const fetched = await dbService.databases?.listDocuments(dbService.dbId, 'services');
        if (fetched && fetched.documents && fetched.documents.length > 0) {
          setServices(fetched.documents);
        }
      } catch {
        // Silently fall back to default services
      }
    };
    fetchServices();
  }, []);

  return (
    <section id="services" className="py-24 border-b minimal-border relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-black tracking-tighter mb-4"
          >
            What I <span className="text-gradient">Do Best</span>
          </motion.h2>
          <p className="text-zinc-500 dark:text-zinc-400 font-light text-base leading-relaxed">
            I bridge design and logic, crafting fluid web interfaces backed by stable cloud architectures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const borders = {
              indigo: "group-hover:border-indigo-500/50 group-hover:shadow-[0_0_30px_rgba(79,70,229,0.15)]",
              purple: "group-hover:border-purple-500/50 group-hover:shadow-[0_0_30px_rgba(168,85,247,0.15)]",
              cyan: "group-hover:border-cyan-500/50 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]"
            };
            const icons = {
              indigo: "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white",
              purple: "bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 group-hover:bg-purple-500 group-hover:text-white",
              cyan: "bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white"
            };

            const accent = service.accentColor || 'indigo';
            const cardStyle = borders[accent] || borders.indigo;
            const iconStyle = icons[accent] || icons.indigo;

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className={`minimal-card p-8 group border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-950/10 hover:bg-zinc-50 dark:hover:bg-zinc-900/10 cursor-default transition-all duration-500 ${cardStyle}`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-all duration-500 ${iconStyle}`}>
                  <ServiceIcon type={service.iconName} />
                </div>

                <h3 className="text-xl font-bold mb-3 text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {service.title}
                </h3>

                <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed text-sm">
                  {service.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Services;
