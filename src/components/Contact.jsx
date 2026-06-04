import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { dbService, checkAppwriteConfig } from '../lib/appwrite';

const ContactCardHorizontal = ({ title, value, link, icon, delay }) => {
  const content = (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ x: 5 }}
      className="minimal-card p-5 flex items-center gap-5 group cursor-pointer border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/20 backdrop-blur-md rounded-xl transition-all"
    >
      <div className="w-11 h-11 shrink-0 rounded-full bg-zinc-100 dark:bg-zinc-800/60 flex items-center justify-center group-hover:bg-indigo-500/10 transition-colors">
        <div className="text-zinc-600 dark:text-zinc-400 group-hover:text-indigo-500 transition-colors">
          {icon}
        </div>
      </div>
      <div className="text-left">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">{title}</h4>
        <p className="text-zinc-800 dark:text-zinc-200 text-sm font-semibold">{value}</p>
      </div>
    </motion.div>
  );

  return link ? (
    <a href={link} target={link.startsWith('http') ? "_blank" : "_self"} rel="noopener noreferrer" className="block w-full">
      {content}
    </a>
  ) : (
    <div className="w-full">{content}</div>
  );
};

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [activeInput, setActiveInput] = useState(null);
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState({
    email: "swastiksaumya09@gmail.com",
    phone: "+91 9507320557",
    linkedin: "https://linkedin.com/in/swastik-saumya",
    github: "https://github.com/Swastiksaumya1"
  });

  useEffect(() => {
    const fetchContactDetails = async () => {
      try {
        const data = await dbService.getProfile();
        if (data) {
          setProfile({
            email: data.email || "swastiksaumya09@gmail.com",
            phone: data.phone || "+91 9507320557",
            linkedin: data.linkedin || "https://linkedin.com/in/swastik-saumya",
            github: data.github || "https://github.com/Swastiksaumya1"
          });
        }
      } catch (err) {
        console.warn("Using default contact details due to fetch error:", err);
      }
    };
    fetchContactDetails();
  }, []);
  
  // Toast notifications states
  const [toast, setToast] = useState(null); // null | { type: 'success' | 'error', text: string }

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Client-side validation
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setToast({ type: 'error', text: 'All fields are required. Please verify.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setToast({ type: 'error', text: 'Please input a valid email address.' });
      return;
    }

    setLoading(true);
    const isConfigured = checkAppwriteConfig();

    try {
      if (isConfigured) {
        // Save to Appwrite
        await dbService.createMessage({
          name: formData.name,
          email: formData.email,
          message: formData.message
        });
        setToast({
          type: 'success',
          text: `Message transmitted! Thank you, ${formData.name}.`
        });
      } else {
        // Simulated fallback mode
        console.warn("Appwrite is not configured. Simulating form submission.");
        await new Promise((resolve) => setTimeout(resolve, 1500)); // simulate network delay
        setToast({
          type: 'success',
          text: `(Offline Demo Mode) Message simulated! Thanks, ${formData.name}.`
        });
      }
      
      // Clear form
      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      console.error("Contact Form error:", err);
      setToast({
        type: 'error',
        text: 'Failed to deliver message. Check database rules or connection.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 relative overflow-hidden border-t minimal-border">
      {/* Background Decorative Blur Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 opacity-30">
        <div className="absolute bottom-[-100px] right-[-100px] w-96 h-96 bg-purple-500/10 rounded-full filter blur-3xl"></div>
        <div className="absolute top-[10%] left-[-100px] w-80 h-80 bg-indigo-500/10 rounded-full filter blur-3xl"></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h2 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-4xl md:text-5xl font-black tracking-tighter mb-6"
          >
            Get In <span className="text-gradient">Touch</span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-base md:text-lg text-zinc-600 dark:text-zinc-400 font-light leading-relaxed"
          >
            I'm currently seeking new collaborative opportunities. Whether you have a specific project inquiry,
            or just want to exchange ideas, feel free to drop a line!
          </motion.p>
        </div>

        {/* Dynamic Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* LEFT SIDE: Structured Contact Details */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-tight mb-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              Direct Contact
            </h3>
            
            <ContactCardHorizontal 
              title="Primary Email" 
              value={profile.email} 
              link={`mailto:${profile.email}`}
              delay={0.1}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              }
            />
            <ContactCardHorizontal 
              title="Telephone" 
              value={profile.phone} 
              link={`tel:${profile.phone}`}
              delay={0.2}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              }
            />
            <ContactCardHorizontal 
              title="LinkedIn Hub" 
              value={profile.linkedin.replace("https://", "").replace("www.", "").replace("linkedin.com/in/", "")} 
              link={profile.linkedin}
              delay={0.3}
              icon={
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
                </svg>
              }
            />
            <ContactCardHorizontal 
              title="GitHub Profile" 
              value={profile.github.replace("https://", "").replace("www.", "").replace("github.com/", "")} 
              link={profile.github}
              delay={0.4}
              icon={
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
              }
            />
          </div>

          {/* RIGHT SIDE: Interactive Glassmorphic Form */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-7"
          >
            <div className="relative bg-zinc-50/70 dark:bg-zinc-900/40 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800/80 p-8 rounded-2xl shadow-xl w-full">
              <div className="absolute inset-0 bg-linear-to-br from-indigo-500/5 to-purple-500/5 rounded-2xl pointer-events-none"></div>

              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-tight mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-3">
                Send Electronic Mail
              </h3>

              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                {/* Floating Name input */}
                <div className="relative">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    onFocus={() => setActiveInput('name')}
                    onBlur={() => setActiveInput(null)}
                    required
                    className="w-full bg-zinc-100/50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-850 text-zinc-900 dark:text-white rounded-lg px-4 py-3.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-light pt-6"
                  />
                  <label
                    className={`absolute left-4 pointer-events-none transition-all duration-300 font-sans tracking-wide text-xs ${
                      activeInput === 'name' || formData.name
                        ? 'top-1.5 text-indigo-500 text-[10px] font-bold uppercase'
                        : 'top-4 text-zinc-500 font-light'
                    }`}
                  >
                    Your Name
                  </label>
                </div>

                {/* Floating Email input */}
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onFocus={() => setActiveInput('email')}
                    onBlur={() => setActiveInput(null)}
                    required
                    className="w-full bg-zinc-100/50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-850 text-zinc-900 dark:text-white rounded-lg px-4 py-3.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-light pt-6"
                  />
                  <label
                    className={`absolute left-4 pointer-events-none transition-all duration-300 font-sans tracking-wide text-xs ${
                      activeInput === 'email' || formData.email
                        ? 'top-1.5 text-indigo-500 text-[10px] font-bold uppercase'
                        : 'top-4 text-zinc-500 font-light'
                    }`}
                  >
                    Email Address
                  </label>
                </div>

                {/* Floating Message Textarea */}
                <div className="relative">
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    onFocus={() => setActiveInput('message')}
                    onBlur={() => setActiveInput(null)}
                    required
                    rows="5"
                    className="w-full bg-zinc-100/50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-850 text-zinc-900 dark:text-white rounded-lg px-4 py-3.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-light pt-6 resize-none"
                  />
                  <label
                    className={`absolute left-4 pointer-events-none transition-all duration-300 font-sans tracking-wide text-xs ${
                      activeInput === 'message' || formData.message
                        ? 'top-1.5 text-indigo-500 text-[10px] font-bold uppercase'
                        : 'top-4 text-zinc-500 font-light'
                    }`}
                  >
                    Detailed Message
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-lg text-white font-bold tracking-wider text-xs uppercase bg-indigo-600 hover:bg-indigo-500 hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] disabled:bg-zinc-800 dark:disabled:bg-zinc-900 disabled:text-zinc-500 disabled:shadow-none transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                      Transmitting Message...
                    </>
                  ) : (
                    'Transmit Message'
                  )}
                </button>
              </form>
            </div>
          </motion.div>

        </div>

        {/* Minimal Footer Signature */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.3 }}
          className="pt-8 border-t minimal-border text-center mt-24"
        >
          <p className="text-zinc-500 text-sm">
            Designed & Built by Swastik Saumya
          </p>
        </motion.div>
      </div>

      {/* STUNNING TOAST ALERT MODAL */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={`fixed bottom-6 right-6 z-100 max-w-sm flex items-center gap-3 p-4 rounded-xl border shadow-2xl backdrop-blur-lg ${
              toast.type === 'success'
                ? 'bg-zinc-950/90 border-emerald-500/30 text-emerald-400'
                : 'bg-zinc-950/90 border-red-500/30 text-red-400'
            }`}
          >
            <div className="shrink-0">
              {toast.type === 'success' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              )}
            </div>
            <span className="text-xs font-semibold font-sans tracking-wide leading-relaxed">
              {toast.text}
            </span>
            <button
              onClick={() => setToast(null)}
              className="ml-auto text-zinc-500 hover:text-white text-xs shrink-0 cursor-pointer"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Contact;
