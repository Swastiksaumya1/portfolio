import { useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { dbService } from '../lib/appwrite';

const DEFAULT_PROFILE = {
  name: "Swastik Saumya",
  title: "Frontend Developer",
  bio: "Skilled in React.js, Redux Toolkit, and modern UI frameworks. Experienced in building scalable applications with responsive design, real-time data handling, and optimized performance. Passionate about delivering clean, maintainable code and eager to contribute to dynamic teams.",
  imageUrl: "/profile.jpg",
  github: "https://github.com/Swastiksaumya1",
  linkedin: "https://linkedin.com/in/swastik-saumya",
  email: "swastiksaumya09@gmail.com",
  phone: "+91 9507320557"
};

const TiltImage = ({ src, alt }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });
 
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["17.5deg", "-17.5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-17.5deg", "17.5deg"]);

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
      className="relative w-64 h-64 md:w-80 md:h-80 lg:w-96 lg:h-96"
    >
      <div 
        style={{ transform: "translateZ(50px)" }}
        className="absolute inset-0 bg-indigo-500/20 translate-x-4 translate-y-4 rounded-xl"
      ></div>
      <img 
        src={src} 
        alt={alt} 
        style={{ transform: "translateZ(75px)" }}
        className="absolute inset-0 w-full h-full object-cover border-2 border-indigo-500 shadow-2xl rounded-xl"
      />
    </motion.div>
  );
};

const Hero = () => {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await dbService.getProfile();
        if (data) {
          setProfile({
            name: data.name || DEFAULT_PROFILE.name,
            title: data.title || DEFAULT_PROFILE.title,
            bio: data.bio || DEFAULT_PROFILE.bio,
            imageUrl: data.imageUrl || DEFAULT_PROFILE.imageUrl,
            github: data.github || DEFAULT_PROFILE.github,
            linkedin: data.linkedin || DEFAULT_PROFILE.linkedin,
            email: data.email || DEFAULT_PROFILE.email,
            phone: data.phone || DEFAULT_PROFILE.phone,
          });
        }
      } catch (err) {
        console.warn("Using default profile due to fetch error:", err);
        if (err.code === 401 || err.code === 403) {
          console.warn("Appwrite Database TIP: This is likely a permission issue. Go to your Appwrite Console -> Database -> profile Collection -> Settings, add the role 'Any', and tick 'Read' permission so guest visitors can view home details!");
        } else if (err.code === 404) {
          console.warn("Appwrite Database TIP: Collection 'profile' not found. Ensure you have created the collection in your Appwrite console.");
        }
      }
    };
    fetchProfile();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  const nameParts = profile.name.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  return (
    <section id="home" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden min-h-screen flex items-center border-b minimal-border">
      {/* Animated Color Blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="blob bg-indigo-300 w-96 h-96 top-0 -left-10"></div>
        <div className="blob bg-cyan-300 w-96 h-96 top-40 right-10 animation-delay-2000"></div>
        <div className="blob bg-purple-300 w-96 h-96 -bottom-20 left-40 animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="flex flex-col-reverse lg:flex-row items-center justify-between gap-16">
          <motion.div 
            className="lg:w-3/5 text-center lg:text-left"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-6 leading-[1.1]">
              {firstName} <br />
              <span className="text-gradient">{lastName}</span>
            </motion.h1>
            
            <motion.p variants={itemVariants} className="text-xl md:text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-6">
              {profile.title}
            </motion.p>
            
            <motion.p variants={itemVariants} className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto lg:mx-0 mb-10 leading-relaxed font-light">
              {profile.bio}
            </motion.p>
            
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a href="#projects" className="minimal-button text-center">
                View Projects
              </a>
              <a href="#contact" className="minimal-button-outline text-center bg-white/50 dark:bg-black/50 backdrop-blur-sm">
                Contact Me
              </a>
            </motion.div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="lg:w-2/5 flex justify-center lg:justify-end"
            style={{ perspective: 1000 }}
          >
            <TiltImage src={profile.imageUrl} alt={profile.name} />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
