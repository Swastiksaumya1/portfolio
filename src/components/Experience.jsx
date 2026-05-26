import React from 'react';
import { motion } from 'framer-motion';

const Experience = () => {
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
              <div className="flex flex-col md:flex-row md:gap-8 group">
                <div className="md:w-1/3 mb-4 md:mb-0 relative">
                  <div className="absolute -left-4 top-1 w-1 h-full bg-indigo-500/20 group-hover:bg-indigo-500 transition-colors duration-500 rounded-full hidden md:block"></div>
                  <p className="font-bold text-lg group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">Techno Hack</p>
                  <p className="text-zinc-500 text-sm">Jan 2024 – Feb 2024</p>
                  <p className="text-zinc-500 text-sm">Remote</p>
                </div>
                <div className="md:w-2/3">
                  <h4 className="text-xl font-bold mb-4">Web Development Specialist</h4>
                  <ul className="list-disc list-outside ml-4 space-y-2 text-zinc-600 dark:text-zinc-400 font-light">
                    <li>Engineered production-ready React applications including a real-time input validation system and optimized timing logic.</li>
                    <li>Implemented responsive design patterns ensuring cross-browser compatibility and a mobile-first approach.</li>
                    <li>Utilized modern JavaScript ES6+ features and React best practices for maintainable, scalable codebases.</li>
                  </ul>
                </div>
              </div>

              <div className="flex flex-col md:flex-row md:gap-8 group">
                <div className="md:w-1/3 mb-4 md:mb-0 relative">
                  <div className="absolute -left-4 top-1 w-1 h-full bg-cyan-500/20 group-hover:bg-cyan-500 transition-colors duration-500 rounded-full hidden md:block"></div>
                  <p className="font-bold text-lg group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">Code Alpha</p>
                  <p className="text-zinc-500 text-sm">Aug 2023 – Sep 2023</p>
                  <p className="text-zinc-500 text-sm">Remote</p>
                </div>
                <div className="md:w-2/3">
                  <h4 className="text-xl font-bold mb-4">Web Development Specialist</h4>
                  <ul className="list-disc list-outside ml-4 space-y-2 text-zinc-600 dark:text-zinc-400 font-light">
                    <li>Built a social media dashboard with dynamic data visualization and real-time updates for user engagement metrics.</li>
                    <li>Developed a personal portfolio website with optimized performance and SEO implementation reaching 95+ Lighthouse scores.</li>
                    <li>Utilized React component architecture and state management for efficient data flow and rendering.</li>
                  </ul>
                </div>
              </div>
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
              <div className="flex flex-col md:flex-row md:gap-8 group">
                <div className="md:w-1/3 mb-2 md:mb-0 relative">
                  <div className="absolute -left-4 top-2 w-2 h-2 rounded-full bg-purple-500/20 group-hover:bg-purple-500 transition-colors duration-500 hidden md:block"></div>
                  <p className="text-zinc-500 text-sm"> 2022 – 2025</p>
                  <p className="text-zinc-500 text-sm">Ghaziabad, India</p>
                </div>
                <div className="md:w-2/3">
                  <h4 className="text-lg font-bold group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">Institute of Management Studies University Courses Campus (IMSUC)</h4>
                  <p className="text-zinc-600 dark:text-zinc-400 font-light">Bachelor of Computer Applications (BCA)</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row md:gap-8 group">
                <div className="md:w-1/3 mb-2 md:mb-0 relative">
                  <div className="absolute -left-4 top-2 w-2 h-2 rounded-full bg-indigo-500/20 group-hover:bg-indigo-500 transition-colors duration-500 hidden md:block"></div>
                  <p className="text-zinc-500 text-sm">2022</p>
                  <p className="text-zinc-500 text-sm">Bihar, India</p>
                </div>
                <div className="md:w-2/3">
                  <h4 className="text-lg font-bold group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">State Board of Technical Education</h4>
                  <p className="text-zinc-600 dark:text-zinc-400 font-light">Senior Secondary (XII)</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row md:gap-8 group">
                <div className="md:w-1/3 mb-2 md:mb-0 relative">
                  <div className="absolute -left-4 top-2 w-2 h-2 rounded-full bg-cyan-500/20 group-hover:bg-cyan-500 transition-colors duration-500 hidden md:block"></div>
                  <p className="text-zinc-500 text-sm">2020</p>
                  <p className="text-zinc-500 text-sm">Bihar, India</p>
                </div>
                <div className="md:w-2/3">
                  <h4 className="text-lg font-bold group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">B.D Public School (CBSE)</h4>
                  <p className="text-zinc-600 dark:text-zinc-400 font-light">Secondary (X)</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
