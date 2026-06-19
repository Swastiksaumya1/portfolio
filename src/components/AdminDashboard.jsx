import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './ProtectedRoute';
import { dbService, storageService, checkAppwriteConfig } from '../lib/appwrite';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDashboard = () => {
  const { user, logout, refreshResume } = useAuth();
  const navigate = useNavigate();

  // Tab State: 'overview' | 'projects' | 'profile' | 'skills' | 'experience' | 'education' | 'messages' | 'resume' | 'blog'
  const [activeTab, setActiveTab] = useState('overview');
  
  // Unified Error State
  const [projectError, setProjectError] = useState('');

  // 1. Projects states
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectForm, setProjectForm] = useState({
    title: '', description: '', tags: '', link: '', imageUrl: ''
  });
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectSubmitLoading, setProjectSubmitLoading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [fileError, setFileError] = useState('');

  // 2. Profile states
  const [profileDoc, setProfileDoc] = useState(null);
  const [profileForm, setProfileForm] = useState({
    name: '', title: '', bio: '', imageUrl: '', email: '', phone: '', linkedin: '', github: ''
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSubmitLoading, setProfileSubmitLoading] = useState(false);

  // 3. Skills states
  const [skills, setSkills] = useState([]);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [skillForm, setSkillForm] = useState({
    category: '', items: '', color: 'indigo', type: 'skill', order: 0
  });
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [skillSubmitLoading, setSkillSubmitLoading] = useState(false);

  // 4. Experiences states
  const [experiences, setExperiences] = useState([]);
  const [loadingExperiences, setLoadingExperiences] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);
  const [experienceForm, setExperienceForm] = useState({
    company: '', role: '', duration: '', location: '', bullets: '', order: 0
  });
  const [showExperienceForm, setShowExperienceForm] = useState(false);
  const [experienceSubmitLoading, setExperienceSubmitLoading] = useState(false);

  // 5. Education states
  const [education, setEducation] = useState([]);
  const [loadingEducation, setLoadingEducation] = useState(false);
  const [editingEducation, setEditingEducation] = useState(null);
  const [educationForm, setEducationForm] = useState({
    institution: '', degree: '', duration: '', location: '', order: 0
  });
  const [showEducationForm, setShowEducationForm] = useState(false);
  const [educationSubmitLoading, setEducationSubmitLoading] = useState(false);

  // 6. Messages states
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // 7. Blog states
  const [blogPosts, setBlogPosts] = useState([]);
  const [loadingBlogPosts, setLoadingBlogPosts] = useState(false);
  const [editingBlogPost, setEditingBlogPost] = useState(null);
  const [blogForm, setBlogForm] = useState({
    title: '', content: '', slug: ''
  });
  const [showBlogForm, setShowBlogForm] = useState(false);
  const [blogSubmitLoading, setBlogSubmitLoading] = useState(false);

  // 8. Resumes states
  const [resumes, setResumes] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(false);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [resumeFileError, setResumeFileError] = useState('');

  const isConfigured = checkAppwriteConfig();

  // --- Projects API calls ---
  // 1. fetchProjects: Triggered when mounting the projects tab or overview tab.
  // 2. It queries the Appwrite database service to fetch all documents in the projects collection.
  // 3. If successful, it stores the results in the local 'projects' array state to render them.
  // 4. If it fails, it catches the error and sets an error message state.
  const fetchProjects = async () => {
    if (!isConfigured) return;
    setLoadingProjects(true);
    try {
      const data = await dbService.listProjects();
      setProjects(data || []);
    } catch (err) {
      console.error(err);
      setProjectError("Failed to load projects from Appwrite database.");
    } finally {
      setLoadingProjects(false);
    }
  };

  // 1. handleImageUpload: Triggered when the user selects a screenshot file for a project.
  // 2. It checks for file validity, sets a loading state, and uploads the file to the Appwrite Storage bucket.
  // 3. Upon successful upload, it fetches a clean preview URL using the storage file ID.
  // 4. Finally, it updates the project form's 'imageUrl' field with the preview URL so the user can see it.
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingFile(true);
    setFileError('');
    try {
      const res = await storageService.uploadFile(file);
      const previewUrl = storageService.getFilePreview(res.$id);
      setProjectForm(prev => ({ ...prev, imageUrl: previewUrl }));
    } catch (err) {
      setFileError('Image upload failed. Please verify storage bucket config & permissions.');
      console.error(err);
    } finally {
      setUploadingFile(false);
    }
  };

  // 1. handleProjectSubmit: Handles form submission for creating or modifying a project.
  // 2. It parses the comma-separated tag string into a clean JS array.
  // 3. If in edit mode (editingProject exists), it calls the update API using the document ID.
  // 4. Otherwise, it calls the create API to publish a new project document.
  // 5. It resets form fields, hides the editor form, and fetches the updated projects list.
  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    setProjectError('');
    if (!projectForm.title || !projectForm.description) {
      setProjectError('Title and description are required.');
      return;
    }
    const parsedTags = projectForm.tags
      ? projectForm.tags.split(',').map(t => t.trim()).filter(Boolean)
      : [];
    const data = {
      title: projectForm.title,
      description: projectForm.description,
      tags: parsedTags,
      link: projectForm.link || '',
      imageUrl: projectForm.imageUrl || ''
    };
    setProjectSubmitLoading(true);
    try {
      if (editingProject) {
        await dbService.updateProject(editingProject.$id, data);
      } else {
        await dbService.createProject(data);
      }
      setProjectForm({ title: '', description: '', tags: '', link: '', imageUrl: '' });
      setEditingProject(null);
      setShowProjectForm(false);
      fetchProjects();
    } catch (err) {
      setProjectError(err.message || "An error occurred during projects submission.");
    } finally {
      setProjectSubmitLoading(false);
    }
  };

  const startProjectEdit = (proj) => {
    setEditingProject(proj);
    setProjectForm({
      title: proj.title,
      description: proj.description,
      tags: proj.tags ? proj.tags.join(', ') : '',
      link: proj.link || '',
      imageUrl: proj.imageUrl || ''
    });
    setShowProjectForm(true);
  };

  // 1. deleteProject: Triggered when the user clicks 'Delete' on a project card.
  // 2. It prompts a confirmation dialog to verify user intent.
  // 3. If confirmed, it deletes the document from Appwrite using the document ID.
  // 4. It re-fetches the project records to sync the list dynamically.
  const deleteProject = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      await dbService.deleteProject(id);
      fetchProjects();
    } catch {
      setProjectError("Could not delete project. Check permissions.");
    }
  };

  // --- Profile API calls ---
  // 1. fetchProfile: Triggered when mounting the Profile edit tab.
  // 2. Queries Appwrite database for the single developer profile configuration document.
  // 3. Populates form state variables with name, bio, image, and social media handles.
  const fetchProfile = async () => {
    if (!isConfigured) return;
    setProfileLoading(true);
    try {
      const data = await dbService.getProfile();
      if (data) {
        setProfileDoc(data);
        setProfileForm({
          name: data.name || '',
          title: data.title || '',
          bio: data.bio || '',
          imageUrl: data.imageUrl || '',
          email: data.email || '',
          phone: data.phone || '',
          linkedin: data.linkedin || '',
          github: data.github || ''
        });
      }
    } catch (err) {
      console.error(err);
      setProjectError("Failed to fetch profile details.");
    } finally {
      setProfileLoading(false);
    }
  };

  // 1. handleProfileSubmit: Triggers on saving modifications to profile details.
  // 2. It calls the updateProfile database API using the existing document ID.
  // 3. Displays an alert upon a successful update and re-queries the profile data.
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProjectError('');
    setProfileSubmitLoading(true);
    try {
      await dbService.updateProfile(profileDoc?.$id, profileForm);
      alert("Developer Profile details modified successfully!");
      fetchProfile();
    } catch (err) {
      setProjectError(err.message || "Failed to update profile details.");
    } finally {
      setProfileSubmitLoading(false);
    }
  };

  // --- Skills API calls ---
  // 1. fetchSkills: Queries the Appwrite skills collection.
  // 2. Sets the skills array state to render them grouped by categories in the UI.
  const fetchSkills = async () => {
    if (!isConfigured) return;
    setLoadingSkills(true);
    try {
      const data = await dbService.listSkills();
      setSkills(data || []);
    } catch (err) {
      console.error(err);
      setProjectError("Failed to load skills list.");
    } finally {
      setLoadingSkills(false);
    }
  };

  // 1. handleSkillSubmit: Creates or updates a skill block category.
  // 2. Parses comma-separated skill items into a list.
  // 3. Saves or updates the skill document in the database and re-queries the skills collection.
  const handleSkillSubmit = async (e) => {
    e.preventDefault();
    setProjectError('');
    if (!skillForm.category) {
      setProjectError('Skill Category name is required.');
      return;
    }
    const data = {
      category: skillForm.category,
      items: skillForm.items ? skillForm.items.split(',').map(s => s.trim()).filter(Boolean) : [],
      color: skillForm.color,
      type: skillForm.type,
      order: Number(skillForm.order)
    };
    setSkillSubmitLoading(true);
    try {
      if (editingSkill) {
        await dbService.updateSkill(editingSkill.$id, data);
      } else {
        await dbService.createSkill(data);
      }
      setSkillForm({ category: '', items: '', color: 'indigo', type: 'skill', order: 0 });
      setEditingSkill(null);
      setShowSkillForm(false);
      fetchSkills();
    } catch (err) {
      setProjectError(err.message || "An error occurred saving technical skill.");
    } finally {
      setSkillSubmitLoading(false);
    }
  };

  const startSkillEdit = (skill) => {
    setEditingSkill(skill);
    setSkillForm({
      category: skill.category || '',
      items: Array.isArray(skill.items) ? skill.items.join(', ') : skill.items || '',
      color: skill.color || 'indigo',
      type: skill.type || 'skill',
      order: skill.order || 0
    });
    setShowSkillForm(true);
  };

  // 1. deleteSkill: Prompts for confirmation and deletes a skill document by ID.
  const deleteSkill = async (id) => {
    if (!window.confirm("Delete this skill block?")) return;
    try {
      await dbService.deleteSkill(id);
      fetchSkills();
    } catch {
      setProjectError("Could not delete technical skill.");
    }
  };

  // --- Experiences API calls ---
  // --- Experiences API calls ---
  // 1. fetchExperiences: Queries the Appwrite work experiences collection.
  // 2. Orders the experiences and saves them in the local array state.
  const fetchExperiences = async () => {
    if (!isConfigured) return;
    setLoadingExperiences(true);
    try {
      const data = await dbService.listExperience();
      setExperiences(data || []);
    } catch (err) {
      console.error(err);
      setProjectError("Failed to load work experience list.");
    } finally {
      setLoadingExperiences(false);
    }
  };

  // 1. handleExperienceSubmit: Creates or updates a work history document.
  // 2. Formats bullets by splitting lines and updates or adds record in the database.
  const handleExperienceSubmit = async (e) => {
    e.preventDefault();
    setProjectError('');
    if (!experienceForm.company || !experienceForm.role) {
      setProjectError('Company name and role are required.');
      return;
    }
    const data = {
      company: experienceForm.company,
      role: experienceForm.role,
      duration: experienceForm.duration,
      location: experienceForm.location,
      bullets: experienceForm.bullets ? experienceForm.bullets.split('\n').map(b => b.trim()).filter(Boolean) : [],
      order: Number(experienceForm.order)
    };
    setExperienceSubmitLoading(true);
    try {
      if (editingExperience) {
        await dbService.updateExperience(editingExperience.$id, data);
      } else {
        await dbService.createExperience(data);
      }
      setExperienceForm({ company: '', role: '', duration: '', location: '', bullets: '', order: 0 });
      setEditingExperience(null);
      setShowExperienceForm(false);
      fetchExperiences();
    } catch (err) {
      setProjectError(err.message || "An error occurred saving work experience.");
    } finally {
      setExperienceSubmitLoading(false);
    }
  };

  const startExperienceEdit = (exp) => {
    setEditingExperience(exp);
    setExperienceForm({
      company: exp.company || '',
      role: exp.role || '',
      duration: exp.duration || '',
      location: exp.location || '',
      bullets: Array.isArray(exp.bullets) ? exp.bullets.join('\n') : exp.bullets || '',
      order: exp.order || 0
    });
    setShowExperienceForm(true);
  };

  // 1. deleteExperience: Deletes a work history document by document ID.
  const deleteExperience = async (id) => {
    if (!window.confirm("Delete this work experience timeline block?")) return;
    try {
      await dbService.deleteExperience(id);
      fetchExperiences();
    } catch {
      setProjectError("Could not delete work experience block.");
    }
  };

  // --- Education API calls ---
  // 1. fetchEducationList: Queries the Appwrite education history collection.
  // 2. Stores lists in state to populate academic cards.
  const fetchEducationList = async () => {
    if (!isConfigured) return;
    setLoadingEducation(true);
    try {
      const data = await dbService.listEducation();
      setEducation(data || []);
    } catch (err) {
      console.error(err);
      setProjectError("Failed to load academic education history.");
    } finally {
      setLoadingEducation(false);
    }
  };

  // 1. handleEducationSubmit: Publishes or updates an education credential.
  const handleEducationSubmit = async (e) => {
    e.preventDefault();
    setProjectError('');
    if (!educationForm.institution || !educationForm.degree) {
      setProjectError('Institution and degree details are required.');
      return;
    }
    const data = {
      institution: educationForm.institution,
      degree: educationForm.degree,
      duration: educationForm.duration,
      location: educationForm.location,
      order: Number(educationForm.order)
    };
    setEducationSubmitLoading(true);
    try {
      if (editingEducation) {
        await dbService.updateEducation(editingEducation.$id, data);
      } else {
        await dbService.createEducation(data);
      }
      setEducationForm({ institution: '', degree: '', duration: '', location: '', order: 0 });
      setEditingEducation(null);
      setShowEducationForm(false);
      fetchEducationList();
    } catch (err) {
      setProjectError(err.message || "An error occurred saving educational history.");
    } finally {
      setEducationSubmitLoading(false);
    }
  };

  const startEducationEdit = (edu) => {
    setEditingEducation(edu);
    setEducationForm({
      institution: edu.institution || '',
      degree: edu.degree || '',
      duration: edu.duration || '',
      location: edu.location || '',
      order: edu.order || 0
    });
    setShowEducationForm(true);
  };

  // 1. deleteEducation: Deletes a credential document from the database.
  const deleteEducation = async (id) => {
    if (!window.confirm("Delete this education block?")) return;
    try {
      await dbService.deleteEducation(id);
      fetchEducationList();
    } catch {
      setProjectError("Could not delete education block.");
    }
  };

  // --- Messages Inbox API calls ---
  // 1. fetchMessages: Queries and lists messages submitted by users via the contact form.
  // 2. Sorts them chronologically with the newest messages on top.
  const fetchMessages = async () => {
    if (!isConfigured) return;
    setLoadingMessages(true);
    try {
      const data = await dbService.listMessages();
      const sorted = (data || []).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setMessages(sorted);
    } catch (err) {
      console.error(err);
      setProjectError("Failed to load inbox messages.");
    } finally {
      setLoadingMessages(false);
    }
  };

  // 1. deleteMessage: Deletes a contact inbox submission from Appwrite.
  const deleteMessage = async (id) => {
    if (!window.confirm("Delete this inbox submission?")) return;
    try {
      await dbService.deleteMessage(id);
      fetchMessages();
    } catch {
      setProjectError("Could not delete message. Check permissions.");
    }
  };

  // --- Blog API calls ---
  // 1. fetchBlogPosts: Lists blog posts from the Appwrite blog collection.
  const fetchBlogPosts = async () => {
    if (!isConfigured) return;
    setLoadingBlogPosts(true);
    try {
      const data = await dbService.listBlogPosts();
      setBlogPosts(data || []);
    } catch (err) {
      console.error(err);
      setProjectError("Failed to fetch blog posts from database.");
    } finally {
      setLoadingBlogPosts(false);
    }
  };

  // 1. handleBlogSubmit: Publishes or edits articles, with title, markdown body, and slug.
  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    setProjectError('');
    if (!blogForm.title || !blogForm.content || !blogForm.slug) {
      setProjectError('Title, content, and slug are required.');
      return;
    }
    setBlogSubmitLoading(true);
    try {
      if (editingBlogPost) {
        await dbService.updateBlogPost(editingBlogPost.$id, blogForm);
      } else {
        await dbService.createBlogPost(blogForm);
      }
      setBlogForm({ title: '', content: '', slug: '' });
      setEditingBlogPost(null);
      setShowBlogForm(false);
      fetchBlogPosts();
    } catch (err) {
      setProjectError(err.message || "Failed to save blog post.");
    } finally {
      setBlogSubmitLoading(false);
    }
  };

  const startBlogEdit = (post) => {
    setEditingBlogPost(post);
    setBlogForm({
      title: post.title || '',
      content: post.content || '',
      slug: post.slug || ''
    });
    setShowBlogForm(true);
  };

  // 1. deleteBlogPost: Deletes a published insights article.
  const deleteBlogPost = async (id) => {
    if (!window.confirm("Delete this blog post?")) return;
    try {
      await dbService.deleteBlogPost(id);
      fetchBlogPosts();
    } catch {
      setProjectError("Could not delete blog post.");
    }
  };

  // --- Resume API calls ---
  // 1. fetchResumes: Retrieves all resumes uploaded by the admin.
  // 2. Sorts them so that the most recently uploaded files appear first in the archive list.
  const fetchResumes = async () => {
    if (!isConfigured) return;
    setLoadingResumes(true);
    try {
      const data = await dbService.listResumes();
      const sorted = (data || []).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
      setResumes(sorted);
    } catch (err) {
      console.error(err);
      setProjectError("Failed to fetch resumes archive.");
    } finally {
      setLoadingResumes(false);
    }
  };

  // 1. handleResumeUpload: Handles uploading a PDF resume to Appwrite Storage and creates a tracking database record.
  // 2. Validates that the selected file is a PDF.
  // 3. Uploads the file to the Appwrite Storage bucket.
  // 4. Creates a resume document in the database, setting the first uploaded resume as active.
  // 5. Calls refreshResume to push the new active URL to the client navigation context immediately.
  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      setResumeFileError('Invalid file type. Only PDF resumes are supported.');
      return;
    }

    setResumeUploading(true);
    setResumeFileError('');
    try {
      const storageFile = await storageService.uploadFile(file);
      const isFirst = resumes.length === 0;
      await dbService.createResume({
        fileId: storageFile.$id,
        fileName: file.name,
        isActive: isFirst
      });
      fetchResumes();
      if (refreshResume) {
        await refreshResume();
      }
    } catch (err) {
      setResumeFileError('Failed to upload PDF to Appwrite storage.');
      console.error(err);
    } finally {
      setResumeUploading(false);
    }
  };

  // 1. toggleResumeActive: Switches the active resume to propagate updates across the layout.
  // 2. Marks the target resume document as active (isActive = true).
  // 3. Deactivates all other resume documents in the database (isActive = false).
  // 4. Triggers refreshResume so public page download actions retrieve the new active file.
  const toggleResumeActive = async (resume) => {
    setProjectError('');
    try {
      await Promise.all(
        resumes
          .filter(r => r.isActive && r.$id !== resume.$id)
          .map(r => dbService.updateResume(r.$id, { isActive: false }))
      );
      await dbService.updateResume(resume.$id, { isActive: true });
      fetchResumes();
      if (refreshResume) {
        await refreshResume();
      }
    } catch (err) {
      setProjectError("Failed to update active resume status.");
      console.error(err);
    }
  };

  // 1. deleteResumeItem: Completely purges a resume from the ecosystem.
  // 2. Physically deletes the PDF file from the Appwrite Storage Bucket.
  // 3. Deletes the reference document from the Appwrite Database.
  // 4. Invokes refreshResume to restore the fallback local PDF link if the deleted resume was active.
  const deleteResumeItem = async (resume) => {
    if (!window.confirm(`Delete resume "${resume.fileName}"?`)) return;
    try {
      await storageService.deleteFile(resume.fileId);
      await dbService.deleteResume(resume.$id);
      fetchResumes();
      if (refreshResume) {
        await refreshResume();
      }
    } catch (err) {
      setProjectError("Could not delete resume document or file.");
      console.error(err);
    }
  };

  // Unified Effect trigger when tab changes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeTab === 'projects') fetchProjects();
      if (activeTab === 'profile') fetchProfile();
      if (activeTab === 'skills') fetchSkills();
      if (activeTab === 'experience') fetchExperiences();
      if (activeTab === 'education') fetchEducationList();
      if (activeTab === 'messages') fetchMessages();
      if (activeTab === 'blog') fetchBlogPosts();
      if (activeTab === 'resume') fetchResumes();
      if (activeTab === 'overview') {
        fetchProjects();
        fetchSkills();
        fetchExperiences();
        fetchEducationList();
        fetchMessages();
        fetchResumes();
      }
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#07070a] text-zinc-100 font-sans">
      {/* Premium Admin Header */}
      <header className="border-b border-zinc-800/80 bg-zinc-950/60 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-20">
          <div className="flex items-center gap-3">
            <span className="text-xl font-black tracking-tighter text-white">
              SWASTIK <span className="text-gradient">CONTROL</span>
            </span>
            <span className="bg-zinc-800 text-zinc-400 border border-zinc-700 text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded">
              CMS v2.1
            </span>
          </div>

          <div className="flex items-center gap-6">
            <span className="hidden md:inline-block text-xs font-semibold text-zinc-400">
              Welcome, <span className="text-indigo-400 font-bold">{user?.email || 'Admin'}</span>
            </span>
            <button
              onClick={() => navigate('/')}
              className="text-zinc-400 hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              View Site
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 border border-zinc-800 hover:border-red-500/50 hover:bg-red-500/10 text-zinc-300 hover:text-red-400 rounded-lg text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
        {!isConfigured && (
          <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 p-4 rounded-xl text-sm mb-8">
            <h3 className="font-bold mb-1">Appwrite Connection Warning</h3>
            <p className="font-light leading-relaxed">
              Your `VITE_APPWRITE_PROJECT_ID` is set to a placeholder. Admin dashboard features will not work correctly until you create a project in the Appwrite Console and paste your Credentials into the project's `.env.local` file.
            </p>
          </div>
        )}

        {/* Tab Controls */}
        <div className="flex flex-wrap border-b border-zinc-800 mb-8 gap-x-6 gap-y-2 text-sm">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'projects', label: 'Projects CRUD', count: projects.length },
            { id: 'profile', label: 'Edit Profile' },
            { id: 'skills', label: 'Manage Skills', count: skills.length },
            { id: 'experience', label: 'Experience', count: experiences.length },
            { id: 'education', label: 'Education', count: education.length },
            { id: 'messages', label: 'Contact Inbox', count: messages.length },
            { id: 'resume', label: 'Resume Manager', count: resumes.length },
            { id: 'blog', label: 'Blog Posts', count: blogPosts.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 font-bold tracking-wider uppercase text-xs transition-colors relative cursor-pointer ${
                activeTab === tab.id ? 'text-indigo-400' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.label} {tab.count !== undefined && `(${tab.count})`}
              {activeTab === tab.id && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" />
              )}
            </button>
          ))}
        </div>

        {projectError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm mb-6 flex items-start gap-2">
            <span>{projectError}</span>
          </div>
        )}

        {/* --- OVERVIEW TAB --- */}
        {activeTab === 'overview' && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-black text-white tracking-tight">Overview Dashboard</h2>
              <p className="text-zinc-400 text-sm font-light mt-1">Real-time statistics and status of your portfolio database</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {/* Projects Stat */}
              <div className="minimal-card p-6 border border-zinc-800 bg-zinc-950/20 flex flex-col justify-between h-40">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Total Projects</span>
                  <span className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </span>
                </div>
                <div>
                  <h3 className="text-4xl font-black text-white mt-2">{projects.length}</h3>
                  <p className="text-zinc-500 text-xs mt-1">Dynamic cards active on page</p>
                </div>
              </div>

              {/* Skills Stat */}
              <div className="minimal-card p-6 border border-zinc-800 bg-zinc-950/20 flex flex-col justify-between h-40">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Skill Categories</span>
                  <span className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </span>
                </div>
                <div>
                  <h3 className="text-4xl font-black text-white mt-2">{skills.length}</h3>
                  <p className="text-zinc-500 text-xs mt-1">Skill blocks in database</p>
                </div>
              </div>

              {/* Timeline Items */}
              <div className="minimal-card p-6 border border-zinc-800 bg-zinc-950/20 flex flex-col justify-between h-40">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Experience & Education</span>
                  <span className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </span>
                </div>
                <div>
                  <h3 className="text-4xl font-black text-white mt-2">{experiences.length + education.length}</h3>
                  <p className="text-zinc-500 text-xs mt-1">Total timeline items</p>
                </div>
              </div>

              {/* Inbox Submissions */}
              <div className={`minimal-card p-6 border bg-zinc-950/20 flex flex-col justify-between h-40 transition-all ${
                messages.length > 0 ? 'border-indigo-500/30 shadow-[0_0_15px_rgba(79,70,229,0.05)]' : 'border-zinc-800'
              }`}>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Inbox Submissions</span>
                  <span className={`p-2 rounded-lg ${messages.length > 0 ? 'bg-indigo-500/20 text-indigo-300 animate-pulse' : 'bg-zinc-800 text-zinc-500'}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </span>
                </div>
                <div>
                  <h3 className="text-4xl font-black text-white mt-2">{messages.length}</h3>
                  <p className="text-zinc-500 text-xs mt-1">Visitor messages received</p>
                </div>
              </div>

              {/* Active Resume */}
              <div className="minimal-card p-6 border border-zinc-800 bg-zinc-950/20 flex flex-col justify-between h-40 md:col-span-2">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Active Resume File</span>
                  <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </span>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white mt-2 truncate max-w-full">
                    {resumes.find(r => r.isActive)?.fileName || 'Local default fallback (/resume.pdf)'}
                  </h4>
                  <p className="text-zinc-500 text-xs mt-1">Active document distributed to visitors</p>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="minimal-card p-8 border border-zinc-800/80 bg-zinc-950/10 rounded-xl mb-12">
              <h3 className="text-base font-bold text-white mb-4">Quick Management Actions</h3>
              <div className="flex flex-wrap gap-4">
                <button onClick={() => setActiveTab('profile')} className="px-4 py-2 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer">
                  Update Profile Details
                </button>
                <button onClick={() => setActiveTab('projects')} className="px-4 py-2 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer">
                  Publish New Project
                </button>
                <button onClick={() => setActiveTab('resume')} className="px-4 py-2 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer">
                  Upload PDF Resume
                </button>
                {messages.length > 0 && (
                  <button onClick={() => setActiveTab('messages')} className="px-4 py-2 bg-indigo-600/10 border border-indigo-500/30 hover:bg-indigo-600/20 text-indigo-400 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer">
                    Read Messages Inbox
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- PROJECTS TAB --- */}
        {activeTab === 'projects' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Manage Projects</h2>
                <p className="text-zinc-400 text-sm font-light mt-1">Add, update, or delete dynamic portfolio project cards</p>
              </div>

              {!showProjectForm && (
                <button
                  onClick={() => {
                    setEditingProject(null);
                    setProjectForm({ title: '', description: '', tags: '', link: '' });
                    setShowProjectForm(true);
                  }}
                  className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold tracking-wider text-xs uppercase hover:shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all cursor-pointer flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                  New Project
                </button>
              )}
            </div>

            <AnimatePresence>
              {showProjectForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-10 bg-zinc-900/30 backdrop-blur-md border border-zinc-800/80 p-6 md:p-8 rounded-xl relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-white">
                      {editingProject ? 'Modify Project Attributes' : 'Create New Portfolio Card'}
                    </h3>
                    <button
                      onClick={() => {
                        setShowProjectForm(false);
                        setEditingProject(null);
                      }}
                      className="text-zinc-400 hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                  </div>

                  <form onSubmit={handleProjectSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Project Title</label>
                      <input
                        type="text"
                        value={projectForm.title}
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                        placeholder="E-commerce Portal"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Live Demonstration Link (URL)</label>
                      <input
                        type="url"
                        value={projectForm.link}
                        onChange={(e) => setProjectForm({ ...projectForm, link: e.target.value })}
                        placeholder="https://my-awesome-app.vercel.app"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Tech Stack Tags (Comma separated)</label>
                      <input
                        type="text"
                        value={projectForm.tags}
                        onChange={(e) => setProjectForm({ ...projectForm, tags: e.target.value })}
                        placeholder="React, Tailwind CSS, Appwrite, Redux Toolkit"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Detailed Project Description</label>
                      <textarea
                        value={projectForm.description}
                        onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                        placeholder="Write a clear, premium summary of the project's architecture..."
                        rows="4"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                        required
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Project Screenshot / Cover Image</label>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="text-xs text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-indigo-600/10 file:text-indigo-400 hover:file:bg-indigo-600/20 file:cursor-pointer cursor-pointer"
                        />
                        {uploadingFile && (
                          <span className="text-zinc-400 text-xs flex items-center gap-2">
                            <span className="w-3.5 h-3.5 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></span>
                            Uploading screenshot...
                          </span>
                        )}
                        {fileError && <span className="text-red-400 text-xs">{fileError}</span>}
                      </div>
                      {projectForm.imageUrl && (
                        <div className="mt-4 relative w-40 h-24 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950">
                          <img src={projectForm.imageUrl} alt="Project Preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-4 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowProjectForm(false);
                          setEditingProject(null);
                        }}
                        className="px-5 py-2.5 rounded-lg border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={projectSubmitLoading}
                        className="px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-widest cursor-pointer disabled:bg-zinc-800 disabled:text-zinc-500"
                      >
                        {projectSubmitLoading ? 'Saving changes...' : (editingProject ? 'Save Project' : 'Publish Project')}
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {loadingProjects ? (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="w-10 h-10 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
                <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Fetching Projects database...</p>
              </div>
            ) : projects.length === 0 ? (
              <div className="border border-dashed border-zinc-800 rounded-xl py-20 text-center text-zinc-500 font-light">
                <p className="text-sm font-semibold mb-1">No Projects Found</p>
                <p className="text-xs text-zinc-600">Dynamic database is empty. Click "New Project" to add your first card.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {projects.map((proj) => (
                  <div key={proj.$id} className="p-6 bg-zinc-900/20 border border-zinc-800 hover:border-zinc-700/80 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all">
                    <div className="grow max-w-3xl">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h4 className="text-lg font-bold text-white">{proj.title}</h4>
                        {proj.link && <span className="text-xs text-indigo-400 font-light">{proj.link}</span>}
                      </div>
                      <p className="text-zinc-400 text-sm font-light line-clamp-2 leading-relaxed mb-3">{proj.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {proj.tags && proj.tags.map((tag, idx) => (
                          <span key={idx} className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">{tag}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 self-end md:self-center shrink-0">
                      <button onClick={() => startProjectEdit(proj)} className="px-4 py-2 border border-zinc-800 hover:border-indigo-500/50 hover:bg-indigo-500/5 text-zinc-400 hover:text-indigo-400 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer">Edit</button>
                      <button onClick={() => deleteProject(proj.$id)} className="px-4 py-2 border border-zinc-800 hover:border-red-500/50 hover:bg-red-500/5 text-zinc-400 hover:text-red-400 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- PROFILE TAB --- */}
        {activeTab === 'profile' && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-black text-white tracking-tight">Edit Developer Profile</h2>
              <p className="text-zinc-400 text-sm font-light mt-1">Configure your main hero introduction, profile picture, and direct contact details</p>
            </div>

            {profileLoading ? (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="w-10 h-10 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
                <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Loading Profile data...</p>
              </div>
            ) : (
              <form onSubmit={handleProfileSubmit} className="bg-zinc-900/10 border border-zinc-800/80 p-8 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Display Name</label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    placeholder="Swastik Saumya"
                    className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                    required
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Professional Title</label>
                  <input
                    type="text"
                    value={profileForm.title}
                    onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                    placeholder="Frontend Developer"
                    className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Profile Image (URL)</label>
                  <input
                    type="text"
                    value={profileForm.imageUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, imageUrl: e.target.value })}
                    placeholder="/profile.jpg"
                    className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Brief Bio / Introduction Description</label>
                  <textarea
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    placeholder="Write a summary of your skills and career objectives..."
                    rows="4"
                    className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                    required
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    placeholder="swastiksaumya09@gmail.com"
                    className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Phone Number</label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    placeholder="+91 9507320557"
                    className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">LinkedIn Profile URL</label>
                  <input
                    type="url"
                    value={profileForm.linkedin}
                    onChange={(e) => setProfileForm({ ...profileForm, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/swastik-saumya"
                    className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">GitHub Profile URL</label>
                  <input
                    type="url"
                    value={profileForm.github}
                    onChange={(e) => setProfileForm({ ...profileForm, github: e.target.value })}
                    placeholder="https://github.com/Swastiksaumya1"
                    className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                  />
                </div>

                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={profileSubmitLoading}
                    className="px-8 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-widest cursor-pointer disabled:bg-zinc-800 disabled:text-zinc-500"
                  >
                    {profileSubmitLoading ? 'Saving...' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* --- SKILLS TAB --- */}
        {activeTab === 'skills' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Manage Skills & Certifications</h2>
                <p className="text-zinc-400 text-sm font-light mt-1">Add, update, or remove technical skills grouped by category or list achievements</p>
              </div>

              {!showSkillForm && (
                <button
                  onClick={() => {
                    setEditingSkill(null);
                    setSkillForm({ category: '', items: '', color: 'indigo', type: 'skill', order: 0 });
                    setShowSkillForm(true);
                  }}
                  className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold tracking-wider text-xs uppercase hover:shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all cursor-pointer flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                  New Skill Block
                </button>
              )}
            </div>

            <AnimatePresence>
              {showSkillForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-10 bg-zinc-900/30 backdrop-blur-md border border-zinc-800/80 p-6 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-white">
                      {editingSkill ? 'Edit Technical Skill Details' : 'Create Skill / Certification Node'}
                    </h3>
                    <button onClick={() => { setShowSkillForm(false); setEditingSkill(null); }} className="text-zinc-400 hover:text-white">Cancel</button>
                  </div>

                  <form onSubmit={handleSkillSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Category or Title</label>
                      <input
                        type="text"
                        value={skillForm.category}
                        onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                        placeholder="Languages or React Native (Meta)"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Type</label>
                      <select
                        value={skillForm.type}
                        onChange={(e) => setSkillForm({ ...skillForm, type: e.target.value })}
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      >
                        <option value="skill">Technical Skill Category</option>
                        <option value="certification">Certification</option>
                      </select>
                    </div>

                    {skillForm.type === 'skill' && (
                      <div className="md:col-span-2">
                        <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Skill Items (Comma separated)</label>
                        <input
                          type="text"
                          value={skillForm.items}
                          onChange={(e) => setSkillForm({ ...skillForm, items: e.target.value })}
                          placeholder="JavaScript, SQL, HTML, CSS"
                          className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Accent Border Color (For Category Card)</label>
                      <select
                        value={skillForm.color}
                        onChange={(e) => setSkillForm({ ...skillForm, color: e.target.value })}
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      >
                        <option value="indigo">Indigo Accent</option>
                        <option value="purple">Purple Accent</option>
                        <option value="cyan">Cyan Accent</option>
                        <option value="emerald">Emerald Accent</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Ordering Sort Weight (Numeric)</label>
                      <input
                        type="number"
                        value={skillForm.order}
                        onChange={(e) => setSkillForm({ ...skillForm, order: e.target.value })}
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-4 mt-2">
                      <button type="button" onClick={() => { setShowSkillForm(false); setEditingSkill(null); }} className="px-5 py-2.5 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-xs font-bold uppercase tracking-widest transition-all">Cancel</button>
                      <button type="submit" disabled={skillSubmitLoading} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-widest disabled:bg-zinc-800">{skillSubmitLoading ? 'Saving...' : 'Save Skill'}</button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {loadingSkills ? (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="w-10 h-10 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
                <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Fetching Skills list...</p>
              </div>
            ) : skills.length === 0 ? (
              <div className="border border-dashed border-zinc-800 rounded-xl py-20 text-center text-zinc-500 font-light">
                <p className="text-sm font-semibold mb-1">No Skill Groups Defined</p>
                <p className="text-xs text-zinc-600">Database is empty. Click "New Skill Block" to introduce details.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {skills.map((skill) => (
                  <div key={skill.$id} className="p-5 bg-zinc-900/20 border border-zinc-800 rounded-xl flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h4 className="text-base font-bold text-white">{skill.category}</h4>
                        <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border ${
                          skill.type === 'certification' ? 'bg-purple-950 border-purple-800 text-purple-300' : 'bg-indigo-950 border-indigo-800 text-indigo-300'
                        }`}>{skill.type}</span>
                        <span className="text-[10px] text-zinc-500">Order: {skill.order}</span>
                      </div>
                      {skill.type === 'skill' && skill.items && (
                        <p className="text-zinc-400 text-sm font-light mt-1">
                          Items: {Array.isArray(skill.items) ? skill.items.join(', ') : skill.items}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button onClick={() => startSkillEdit(skill)} className="px-3.5 py-1.5 border border-zinc-800 text-zinc-400 hover:text-indigo-400 rounded text-xs font-bold uppercase transition-all">Edit</button>
                      <button onClick={() => deleteSkill(skill.$id)} className="px-3.5 py-1.5 border border-zinc-800 text-zinc-400 hover:text-red-400 rounded text-xs font-bold uppercase transition-all">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- EXPERIENCE TAB --- */}
        {activeTab === 'experience' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Manage Work Experience</h2>
                <p className="text-zinc-400 text-sm font-light mt-1">Update timeline details for professional employment background</p>
              </div>

              {!showExperienceForm && (
                <button
                  onClick={() => {
                    setEditingExperience(null);
                    setExperienceForm({ company: '', role: '', duration: '', location: '', bullets: '', order: 0 });
                    setShowExperienceForm(true);
                  }}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold tracking-wider text-xs uppercase hover:shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all cursor-pointer flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                  New Experience
                </button>
              )}
            </div>

            <AnimatePresence>
              {showExperienceForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-10 bg-zinc-900/30 backdrop-blur-md border border-zinc-800/80 p-6 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-white">
                      {editingExperience ? 'Edit Work Timeline Event' : 'Create Work History Event'}
                    </h3>
                    <button onClick={() => { setShowExperienceForm(false); setEditingExperience(null); }} className="text-zinc-400 hover:text-white">Cancel</button>
                  </div>

                  <form onSubmit={handleExperienceSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Company / Enterprise</label>
                      <input
                        type="text"
                        value={experienceForm.company}
                        onChange={(e) => setExperienceForm({ ...experienceForm, company: e.target.value })}
                        placeholder="Techno Hack"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Job Role / Designation</label>
                      <input
                        type="text"
                        value={experienceForm.role}
                        onChange={(e) => setExperienceForm({ ...experienceForm, role: e.target.value })}
                        placeholder="Web Development Specialist"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Duration Period</label>
                      <input
                        type="text"
                        value={experienceForm.duration}
                        onChange={(e) => setExperienceForm({ ...experienceForm, duration: e.target.value })}
                        placeholder="Jan 2024 – Feb 2024"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Location</label>
                      <input
                        type="text"
                        value={experienceForm.location}
                        onChange={(e) => setExperienceForm({ ...experienceForm, location: e.target.value })}
                        placeholder="Remote or Ghaziabad, India"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Bullet Descriptions (One item per line)</label>
                      <textarea
                        value={experienceForm.bullets}
                        onChange={(e) => setExperienceForm({ ...experienceForm, bullets: e.target.value })}
                        placeholder="Engineered production-ready React applications...&#10;Optimized timing logic and input components..."
                        rows="4"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Timeline Ordering (Ascending weight)</label>
                      <input
                        type="number"
                        value={experienceForm.order}
                        onChange={(e) => setExperienceForm({ ...experienceForm, order: e.target.value })}
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-4 mt-2">
                      <button type="button" onClick={() => { setShowExperienceForm(false); setEditingExperience(null); }} className="px-5 py-2.5 border border-zinc-800 text-zinc-300 text-xs font-bold uppercase tracking-widest transition-all">Cancel</button>
                      <button type="submit" disabled={experienceSubmitLoading} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-widest disabled:bg-zinc-800">{experienceSubmitLoading ? 'Saving...' : 'Save Job'}</button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {loadingExperiences ? (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="w-10 h-10 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
                <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Fetching Jobs database...</p>
              </div>
            ) : experiences.length === 0 ? (
              <div className="border border-dashed border-zinc-800 rounded-xl py-20 text-center text-zinc-500 font-light">
                <p className="text-sm font-semibold mb-1">No Experience Found</p>
                <p className="text-xs text-zinc-600">Database is empty. Click "New Experience" to start tracking events.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {experiences.map((exp) => (
                  <div key={exp.$id} className="p-5 bg-zinc-900/20 border border-zinc-800 rounded-xl flex items-center justify-between gap-4">
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        {exp.company}
                        <span className="text-zinc-500 text-xs font-light">({exp.duration})</span>
                      </h4>
                      <p className="text-indigo-400 text-xs mt-1 font-semibold">{exp.role} — {exp.location}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button onClick={() => startExperienceEdit(exp)} className="px-3.5 py-1.5 border border-zinc-800 text-zinc-400 hover:text-indigo-400 rounded text-xs font-bold uppercase transition-all">Edit</button>
                      <button onClick={() => deleteExperience(exp.$id)} className="px-3.5 py-1.5 border border-zinc-800 text-zinc-400 hover:text-red-400 rounded text-xs font-bold uppercase transition-all">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- EDUCATION TAB --- */}
        {activeTab === 'education' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Manage Education History</h2>
                <p className="text-zinc-400 text-sm font-light mt-1">Configure degrees, academic institutes, and timeline achievements</p>
              </div>

              {!showEducationForm && (
                <button
                  onClick={() => {
                    setEditingEducation(null);
                    setEducationForm({ institution: '', degree: '', duration: '', location: '', order: 0 });
                    setShowEducationForm(true);
                  }}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold tracking-wider text-xs uppercase hover:shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all cursor-pointer flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                  New Education Card
                </button>
              )}
            </div>

            <AnimatePresence>
              {showEducationForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-10 bg-zinc-900/30 backdrop-blur-md border border-zinc-800/80 p-6 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-white">
                      {editingEducation ? 'Modify School / Academy Details' : 'Publish New Academic Degree'}
                    </h3>
                    <button onClick={() => { setShowEducationForm(false); setEditingEducation(null); }} className="text-zinc-400 hover:text-white">Cancel</button>
                  </div>

                  <form onSubmit={handleEducationSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">School / University / Institute</label>
                      <input
                        type="text"
                        value={educationForm.institution}
                        onChange={(e) => setEducationForm({ ...educationForm, institution: e.target.value })}
                        placeholder="Institute of Management Studies"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Degree / Qualification</label>
                      <input
                        type="text"
                        value={educationForm.degree}
                        onChange={(e) => setEducationForm({ ...educationForm, degree: e.target.value })}
                        placeholder="Bachelor of Computer Applications (BCA)"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Time Period / Duration</label>
                      <input
                        type="text"
                        value={educationForm.duration}
                        onChange={(e) => setEducationForm({ ...educationForm, duration: e.target.value })}
                        placeholder="2022 – 2025"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Location</label>
                      <input
                        type="text"
                        value={educationForm.location}
                        onChange={(e) => setEducationForm({ ...educationForm, location: e.target.value })}
                        placeholder="Ghaziabad, India"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Timeline Sort Weight (Order)</label>
                      <input
                        type="number"
                        value={educationForm.order}
                        onChange={(e) => setEducationForm({ ...educationForm, order: e.target.value })}
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                      />
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-4 mt-2">
                      <button type="button" onClick={() => { setShowEducationForm(false); setEditingEducation(null); }} className="px-5 py-2.5 border border-zinc-800 text-zinc-300 text-xs font-bold uppercase tracking-widest transition-all">Cancel</button>
                      <button type="submit" disabled={educationSubmitLoading} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-widest disabled:bg-zinc-800">{educationSubmitLoading ? 'Saving...' : 'Save Degree'}</button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {loadingEducation ? (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="w-10 h-10 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
                <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Fetching Academy logs...</p>
              </div>
            ) : education.length === 0 ? (
              <div className="border border-dashed border-zinc-800 rounded-xl py-20 text-center text-zinc-500 font-light">
                <p className="text-sm font-semibold mb-1">No Academic Entry Found</p>
                <p className="text-xs text-zinc-600">Database is empty. Click "New Education Card" to publish academic tracks.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {education.map((edu) => (
                  <div key={edu.$id} className="p-5 bg-zinc-900/20 border border-zinc-800 rounded-xl flex items-center justify-between gap-4">
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        {edu.institution}
                        <span className="text-zinc-500 text-xs font-light">({edu.duration})</span>
                      </h4>
                      <p className="text-indigo-400 text-xs mt-1 font-semibold">{edu.degree} — {edu.location}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button onClick={() => startEducationEdit(edu)} className="px-3.5 py-1.5 border border-zinc-800 text-zinc-400 hover:text-indigo-400 rounded text-xs font-bold uppercase transition-all">Edit</button>
                      <button onClick={() => deleteEducation(edu.$id)} className="px-3.5 py-1.5 border border-zinc-800 text-zinc-400 hover:text-red-400 rounded text-xs font-bold uppercase transition-all">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- MESSAGES INBOX TAB --- */}
        {activeTab === 'messages' && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-black text-white tracking-tight">Messages Inbox</h2>
              <p className="text-zinc-400 text-sm font-light mt-1">Review contact form submissions sent from your portfolio visitors</p>
            </div>

            {loadingMessages ? (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="w-10 h-10 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
                <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Accessing Inbox...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="border border-dashed border-zinc-800 rounded-xl py-20 text-center text-zinc-500 font-light">
                <svg className="w-12 h-12 mx-auto mb-4 text-zinc-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 19v-8.93a2 2 0 01.89-1.664l8-4.666a2 2 0 012.22 0l8 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-2.25-1.5a2 2 0 00-2.22 0l-2.25 1.5" />
                </svg>
                <p className="text-sm font-semibold mb-1">Inbox is Empty</p>
                <p className="text-xs text-zinc-600">No contact submissions have been received yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {messages.map((msg) => (
                  <div key={msg.$id} className="p-6 bg-zinc-900/10 border border-zinc-800 rounded-xl relative overflow-hidden flex flex-col justify-between gap-4">
                    <div className="absolute inset-0 bg-linear-to-r from-indigo-500/5 to-cyan-500/0 rounded-xl opacity-30 pointer-events-none"></div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/60 pb-4">
                      <div>
                        <h4 className="text-base font-bold text-white flex items-center gap-2">
                          {msg.name}
                          <span className="text-zinc-500 text-xs font-light font-sans">
                            ({new Date(msg.timestamp).toLocaleString()})
                          </span>
                        </h4>
                        <a href={`mailto:${msg.email}`} className="text-xs text-indigo-400 hover:text-indigo-300 font-light flex items-center gap-1 mt-1">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {msg.email}
                        </a>
                      </div>

                      <button onClick={() => deleteMessage(msg.$id)} className="px-4 py-2 border border-zinc-800 hover:border-red-500/50 hover:bg-red-500/5 text-zinc-400 hover:text-red-400 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer self-start md:self-center shrink-0">
                        Delete Submission
                      </button>
                    </div>

                    <div className="relative z-10 font-light text-zinc-300 leading-relaxed text-sm whitespace-pre-wrap">
                      "{msg.message}"
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- RESUME MANAGER TAB --- */}
        {activeTab === 'resume' && (
          <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Resume Manager</h2>
                <p className="text-zinc-400 text-sm font-light mt-1">Upload, archive, and select your active PDF resume</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
              {/* Upload Panel */}
              <div className="lg:col-span-1">
                <div className="bg-zinc-900/30 backdrop-blur-md border border-zinc-800/80 p-6 rounded-xl sticky top-24">
                  <h3 className="text-base font-bold text-white mb-4">Upload New Resume</h3>
                  <p className="text-xs text-zinc-400 font-light mb-6">
                    Add a new PDF resume. You can upload multiple versions and swap between them. Only PDF files are supported.
                  </p>

                  <div className="space-y-4">
                    <div className="border border-dashed border-zinc-800 hover:border-indigo-500/50 rounded-xl p-8 text-center transition-colors relative group">
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleResumeUpload}
                        disabled={resumeUploading}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                      />
                      <div className="flex flex-col items-center gap-3">
                        <div className="p-3 bg-zinc-950 rounded-lg text-zinc-400 group-hover:text-indigo-400 transition-colors">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                        </div>
                        <div className="text-xs">
                          <span className="text-indigo-400 font-bold">Click to upload</span> or drag and drop
                        </div>
                        <div className="text-[10px] text-zinc-500">PDF up to 10MB</div>
                      </div>
                    </div>

                    {resumeUploading && (
                      <div className="flex items-center gap-2 text-zinc-400 text-xs py-2 justify-center bg-zinc-950/40 rounded-lg border border-zinc-800">
                        <span className="w-4 h-4 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></span>
                        <span>Uploading document...</span>
                      </div>
                    )}

                    {resumeFileError && (
                      <div className="text-red-400 text-xs py-2 px-3 bg-red-500/10 border border-red-500/20 rounded-lg text-center">
                        {resumeFileError}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Archive List */}
              <div className="lg:col-span-2">
                <div className="bg-zinc-900/10 border border-zinc-800/80 p-6 md:p-8 rounded-xl">
                  <h3 className="text-base font-bold text-white mb-6">Uploaded Resumes Archive</h3>

                  {loadingResumes ? (
                    <div className="flex flex-col items-center py-20 gap-4">
                      <div className="w-10 h-10 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
                      <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Accessing archives...</p>
                    </div>
                  ) : resumes.length === 0 ? (
                    <div className="border border-dashed border-zinc-800 rounded-xl py-20 text-center text-zinc-500 font-light">
                      <svg className="w-12 h-12 mx-auto mb-4 text-zinc-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-sm font-semibold mb-1">No Resumes Found</p>
                      <p className="text-xs text-zinc-600">You haven't uploaded any resumes yet. Use the upload panel to upload your first resume.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {resumes.map((resume) => (
                        <div
                          key={resume.$id}
                          className={`p-5 bg-zinc-950/40 border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                            resume.isActive ? 'border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.03)]' : 'border-zinc-800/80'
                          }`}
                        >
                          <div className="min-w-0 max-w-lg">
                            <div className="flex items-center gap-2 flex-wrap mb-1.5">
                              <h4 className="text-sm font-bold text-white truncate max-w-[280px] sm:max-w-xs">{resume.fileName}</h4>
                              {resume.isActive ? (
                                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                                  Active
                                </span>
                              ) : (
                                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400">
                                  Archived
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-zinc-500 font-light">
                              Uploaded on {new Date(resume.uploadedAt).toLocaleString()}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                            {/* View Document */}
                            <a
                              href={storageService.getFileView(resume.fileId)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-2 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white rounded-lg text-xs font-semibold tracking-wider transition-all"
                            >
                              Preview
                            </a>

                            {/* Toggle Active Status */}
                            {!resume.isActive && (
                              <button
                                onClick={() => toggleResumeActive(resume)}
                                className="px-3.5 py-2 bg-emerald-600/10 border border-emerald-500/20 hover:bg-emerald-600/20 text-emerald-400 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer"
                              >
                                Activate
                              </button>
                            )}

                            {/* Delete */}
                            <button
                              onClick={() => deleteResumeItem(resume)}
                              className="p-2 border border-zinc-800 hover:border-red-500/40 hover:bg-red-500/5 text-zinc-500 hover:text-red-400 rounded-lg transition-all cursor-pointer"
                              title="Delete Resume"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- BLOG POSTS TAB --- */}
        {activeTab === 'blog' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Manage Insights & Articles</h2>
                <p className="text-zinc-400 text-sm font-light mt-1">Compose, edit, or delete markdown-formatted blog articles</p>
              </div>

              {!showBlogForm && (
                <button
                  onClick={() => {
                    setEditingBlogPost(null);
                    setBlogForm({ title: '', content: '', slug: '' });
                    setShowBlogForm(true);
                  }}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold tracking-wider text-xs uppercase hover:shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all cursor-pointer flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                  New Article
                </button>
              )}
            </div>

            <AnimatePresence>
              {showBlogForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-10 bg-zinc-900/30 backdrop-blur-md border border-zinc-800/80 p-6 md:p-8 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-white">
                      {editingBlogPost ? 'Edit Insights Article' : 'Compose New Tech Article'}
                    </h3>
                    <button onClick={() => { setShowBlogForm(false); setEditingBlogPost(null); }} className="text-zinc-400 hover:text-white">Cancel</button>
                  </div>

                  <form onSubmit={handleBlogSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Article Title</label>
                      <input
                        type="text"
                        value={blogForm.title}
                        onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                        placeholder="Migrating to Tailwind CSS v4 in React"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Url Slug (lowercase-with-hyphens)</label>
                      <input
                        type="text"
                        value={blogForm.slug}
                        onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                        placeholder="migrating-tailwind-v4"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light"
                        required
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-zinc-400 text-xs font-bold uppercase tracking-wider mb-2">Content (Markdown supported)</label>
                      <textarea
                        value={blogForm.content}
                        onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                        placeholder="Write article details using standard markdown symbols (# for title, ** for bold, - for lists, ``` for code blocks)..."
                        rows="12"
                        className="w-full bg-zinc-950/60 border border-zinc-800 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all font-light font-mono leading-relaxed"
                        required
                      />
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-4 mt-2">
                      <button type="button" onClick={() => { setShowBlogForm(false); setEditingBlogPost(null); }} className="px-5 py-2.5 border border-zinc-800 text-zinc-300 text-xs font-bold uppercase tracking-widest transition-all">Cancel</button>
                      <button type="submit" disabled={blogSubmitLoading} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-widest disabled:bg-zinc-800">{blogSubmitLoading ? 'Saving...' : 'Publish Article'}</button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {loadingBlogPosts ? (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="w-10 h-10 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
                <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Accessing insights archive...</p>
              </div>
            ) : blogPosts.length === 0 ? (
              <div className="border border-dashed border-zinc-800 rounded-xl py-20 text-center text-zinc-500 font-light">
                <p className="text-sm font-semibold mb-1">No Articles Published</p>
                <p className="text-xs text-zinc-600">Database is empty. Click "New Article" to write your first insights post.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {blogPosts.map((post) => (
                  <div key={post.$id} className="p-5 bg-zinc-900/20 border border-zinc-800 rounded-xl flex items-center justify-between gap-4">
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        {post.title}
                        <span className="text-zinc-500 text-xs font-light font-sans">
                          ({new Date(post.publishedAt).toLocaleDateString()})
                        </span>
                      </h4>
                      <p className="text-zinc-500 text-xs mt-1 font-mono">/{post.slug}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button onClick={() => startBlogEdit(post)} className="px-3.5 py-1.5 border border-zinc-800 text-zinc-400 hover:text-indigo-400 rounded text-xs font-bold uppercase transition-all font-sans">Edit</button>
                      <button onClick={() => deleteBlogPost(post.$id)} className="px-3.5 py-1.5 border border-zinc-800 text-zinc-400 hover:text-red-400 rounded text-xs font-bold uppercase transition-all font-sans">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
