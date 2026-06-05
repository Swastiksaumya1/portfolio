import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { dbService } from '../lib/appwrite';

const DEFAULT_TECHNICAL_SKILLS = [
  { category: "Languages", items: ["JavaScript (ES6+)", "SQL", "HTML/CSS"], color: "indigo" },
  { category: "Frameworks/Libraries", items: ["React.js", "Redux Toolkit", "Node.js", "Tailwind CSS"], color: "purple" },
  { category: "Tools & Platforms", items: ["Git", "GitHub", "Vercel", "Firebase", "Appwrite", "GitHub Copilot"], color: "cyan" }
];

const DEFAULT_CERTIFICATIONS = [
  "React Native (Meta)",
  "Cybersecurity Analyst (Tata/Forage)"
];

const Skills = () => {
  const [technicalSkills, setTechnicalSkills] = useState(DEFAULT_TECHNICAL_SKILLS);
  const [certifications, setCertifications] = useState(DEFAULT_CERTIFICATIONS);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const fetched = await dbService.listSkills();
        if (fetched && fetched.length > 0) {
          const skillsList = fetched
            .filter(doc => doc.type === 'skill')
            .map(doc => ({
              $id: doc.$id,
              category: doc.category,
              items: Array.isArray(doc.items) ? doc.items : (doc.items ? doc.items.split(',').map(s => s.trim()) : []),
              color: doc.color || 'indigo',
              order: doc.order || 0
            }))
            .sort((a, b) => a.order - b.order);

          const certsList = fetched
            .filter(doc => doc.type === 'certification')
            .map(doc => doc.category)
            .filter(Boolean);

          if (skillsList.length > 0) {
            setTechnicalSkills(skillsList);
          }
          if (certsList.length > 0) {
            setCertifications(certsList);
          }
        }
      } catch (err) {
        console.warn("Using default skills due to fetch error:", err);
        if (err.code === 401 || err.code === 403) {
          console.warn("Appwrite Database TIP: This is likely a permission issue. Go to your Appwrite Console -> Database -> skills Collection -> Settings, add the role 'Any', and tick 'Read' permission so guest visitors can view skills!");
        } else if (err.code === 404) {
          console.warn("Appwrite Database TIP: Collection 'skills' not found. Ensure you have created the collection in your Appwrite console.");
        }
      }
    };
    fetchSkills();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <section id="skills" className="py-24 border-b minimal-border relative overflow-hidden">
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.h2 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="text-4xl md:text-5xl font-black tracking-tighter mb-16"
        >
          Technical <span className="text-gradient">Skills</span>
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <motion.div 
            className="space-y-10"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {technicalSkills.map((skillGroup, index) => (
              <motion.div key={index} variants={itemVariants}>
                <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">{skillGroup.category}</h3>
                <div className="flex flex-wrap gap-2">
                  {skillGroup.items.map((item, idx) => {
                    let colorClass = "hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400";
                    if (skillGroup.color === "purple") colorClass = "hover:border-purple-500 hover:text-purple-600 dark:hover:text-purple-400";
                    if (skillGroup.color === "cyan") colorClass = "hover:border-cyan-500 hover:text-cyan-600 dark:hover:text-cyan-400";
                    
                    return (
                      <span key={idx} className={`px-4 py-2 text-sm font-medium border minimal-border rounded-md bg-zinc-50 dark:bg-zinc-900/50 text-zinc-900 dark:text-zinc-100 transition-colors duration-300 cursor-default ${colorClass}`}>
                        {item}
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">Certifications</h3>
            <ul className="space-y-4">
              {certifications.map((cert, idx) => (
                <motion.li 
                  key={idx} 
                  whileHover={{ x: 5 }}
                  className="flex items-center text-zinc-700 dark:text-zinc-300 font-medium cursor-default group"
                >
                  <svg className="w-5 h-5 mr-3 text-indigo-400 dark:text-indigo-500 group-hover:text-purple-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {cert}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
