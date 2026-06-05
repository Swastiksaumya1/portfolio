import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { dbService } from '../lib/appwrite';

const DEFAULT_EXPERIENCES = [
  {
    company: "Techno Hack",
    duration: "Jan 2024 – Feb 2024",
    location: "Remote",
    role: "Web Development Specialist",
    bullets: [
      "Engineered production-ready React applications including a real-time input validation system and optimized timing logic.",
      "Implemented responsive design patterns ensuring cross-browser compatibility and a mobile-first approach.",
      "Utilized modern JavaScript ES6+ features and React best practices for maintainable, scalable codebases."
    ],
    order: 1
  },
  {
    company: "Code Alpha",
    duration: "Aug 2023 – Sep 2023",
    location: "Remote",
    role: "Web Development Specialist",
    bullets: [
      "Built a social media dashboard with dynamic data visualization and real-time updates for user engagement metrics.",
      "Developed a personal portfolio website with optimized performance and SEO implementation reaching 95+ Lighthouse scores.",
      "Utilized React component architecture and state management for efficient data flow and rendering."
    ],
    order: 2
  }
];

const DEFAULT_EDUCATION = [
  {
    institution: "Institute of Management Studies University Courses Campus (IMSUC)",
    degree: "Bachelor of Computer Applications (BCA)",
    duration: "2022 – 2025",
    location: "Ghaziabad, India",
    order: 1
  },
  {
    institution: "State Board of Technical Education",
    degree: "Senior Secondary (XII)",
    duration: "2022",
    location: "Bihar, India",
    order: 2
  },
  {
    institution: "B.D Public School (CBSE)",
    degree: "Secondary (X)",
    duration: "2020",
    location: "Bihar, India",
    order: 3
  }
];

const Experience = () => {
  const [experiences, setExperiences] = useState(DEFAULT_EXPERIENCES);
  const [education, setEducation] = useState(DEFAULT_EDUCATION);

  useEffect(() => {
    const fetchExpAndEdu = async () => {
      try {
        const fetchedExp = await dbService.listExperience();
        if (fetchedExp && fetchedExp.length > 0) {
          const mappedExp = fetchedExp.map(doc => ({
            $id: doc.$id,
            company: doc.company,
            duration: doc.duration,
            location: doc.location,
            role: doc.role,
            bullets: Array.isArray(doc.bullets) 
              ? doc.bullets 
              : (doc.bullets ? doc.bullets.split('\n').map(b => b.trim()).filter(Boolean) : []),
            order: doc.order || 0
          })).sort((a, b) => a.order - b.order);
          setExperiences(mappedExp);
        }

        const fetchedEdu = await dbService.listEducation();
        if (fetchedEdu && fetchedEdu.length > 0) {
          const mappedEdu = fetchedEdu.map(doc => ({
            $id: doc.$id,
            institution: doc.institution,
            degree: doc.degree,
            duration: doc.duration,
            location: doc.location,
            order: doc.order || 0
          })).sort((a, b) => a.order - b.order);
          setEducation(mappedEdu);
        }
      } catch (err) {
        console.warn("Using default experience/education due to fetch error:", err);
        if (err.code === 401 || err.code === 403) {
          console.warn("Appwrite Database TIP: This is likely a permission issue. Go to your Appwrite Console -> Database -> experience/education Collections -> Settings, add the role 'Any', and tick 'Read' permission so guest visitors can view them!");
        } else if (err.code === 404) {
          console.warn("Appwrite Database TIP: Collection 'experience' or 'education' not found. Ensure you have created both collections in your Appwrite console.");
        }
      }
    };
    fetchExpAndEdu();
  }, []);

  return (
    <section id="experience" className="py-24 border-b minimal-border relative overflow-hidden">
      <div className="absolute top-1/2 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>
 
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.h2 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="text-4xl md:text-5xl font-black tracking-tighter mb-16"
        >
          Experience & <span className="text-gradient">Education</span>
        </motion.h2>

        <div className="space-y-16">
          {/* Experience Block */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-xl font-bold uppercase tracking-widest text-zinc-500 mb-6 pb-4 border-b ">Experience</h3>
            
            <div className="space-y-12">
              {experiences.map((exp, idx) => {
                const borderColors = ["bg-indigo-500", "bg-cyan-500", "bg-purple-500"];
                const hoverColors = [
                  "group-hover:text-indigo-600 dark:group-hover:text-indigo-400",
                  "group-hover:text-cyan-600 dark:group-hover:text-cyan-400",
                  "group-hover:text-purple-600 dark:group-hover:text-purple-400"
                ];
                const borderColor = borderColors[idx % borderColors.length];
                const hoverColor = hoverColors[idx % hoverColors.length];

                return (
                  <div key={exp.$id || idx} className="flex flex-col md:flex-row md:gap-8 group">
                    <div className="md:w-1/3 mb-4 md:mb-0 relative">
                      <div className={`absolute -left-4 top-1 w-1 h-full ${borderColor}/20 group-hover:${borderColor} transition-colors duration-500 rounded-full hidden md:block`}></div>
                      <p className={`font-bold text-lg ${hoverColor} transition-colors`}>{exp.company}</p>
                      <p className="text-zinc-500 text-sm">{exp.duration}</p>
                      <p className="text-zinc-500 text-sm">{exp.location}</p>
                    </div>
                    <div className="md:w-2/3">
                      <h4 className="text-xl font-bold mb-4">{exp.role}</h4>
                      <ul className="list-disc list-outside ml-4 space-y-2 text-zinc-600 dark:text-zinc-400 font-light">
                        {exp.bullets.map((bullet, bIdx) => (
                          <li key={bIdx}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Education Block */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h3 className="text-xl font-bold uppercase tracking-widest text-zinc-500 mb-8 pb-4 border-b ">Education</h3>
            
            <div className="space-y-8">
              {education.map((edu, idx) => {
                const dotColors = ["bg-purple-500", "bg-indigo-500", "bg-cyan-500"];
                const hoverColors = [
                  "group-hover:text-purple-600 dark:group-hover:text-purple-400",
                  "group-hover:text-indigo-600 dark:group-hover:text-indigo-400",
                  "group-hover:text-cyan-600 dark:group-hover:text-cyan-400"
                ];
                const dotColor = dotColors[idx % dotColors.length];
                const hoverColor = hoverColors[idx % hoverColors.length];

                return (
                  <div key={edu.$id || idx} className="flex flex-col md:flex-row md:gap-8 group">
                    <div className="md:w-1/3 mb-2 md:mb-0 relative">
                      <div className={`absolute -left-4 top-2 w-2 h-2 rounded-full ${dotColor}/20 group-hover:${dotColor} transition-colors duration-500 hidden md:block`}></div>
                      <p className="text-zinc-500 text-sm">{edu.duration}</p>
                      <p className="text-zinc-500 text-sm">{edu.location}</p>
                    </div>
                    <div className="md:w-2/3">
                      <h4 className={`text-lg font-bold ${hoverColor} transition-colors`}>{edu.institution}</h4>
                      <p className="text-zinc-600 dark:text-zinc-400 font-light">{edu.degree}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
