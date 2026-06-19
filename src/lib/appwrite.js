import { Client, Databases, Account, Storage, Query, ID } from 'appwrite';

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT || import.meta.env.VITE_APPWRITE_URL || 'https://cloud.appwrite.io/v1';
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID;

// Instantiate the Appwrite client
const client = new Client();

let databases = null;
let account = null;
let storage = null;
let isConfigured = false;

// Only set client parameters if Project ID is valid and not placeholder
if (projectId && projectId !== 'your_project_id_here' && !projectId.startsWith('66432b00000000')) {
  client.setEndpoint(endpoint).setProject(projectId);
  databases = new Databases(client);
  account = new Account(client);
  storage = new Storage(client);
  isConfigured = true;
} else {
  console.warn("Appwrite VITE_APPWRITE_PROJECT_ID is missing or using placeholder! Running in dynamic fallback mode.");
}

// Fallback to local hardcoded data if Appwrite is not configured
export const checkAppwriteConfig = () => isConfigured;

export { client, databases, account, storage, ID };

// --- Auth Service Wrapper ---
export const authService = {
  // Login standard credentials
  async login(email, password) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    // In Appwrite Web SDK v14+, account.createEmailPasswordSession is standard
    try {
      return await account.createEmailPasswordSession(email, password);
    } catch (err) {
      // Fallback to older Web SDK v13/12 method createEmailSession just in case
      if (err.message && err.message.includes('createEmailPasswordSession')) {
        return await account.createEmailSession(email, password);
      }
      throw err;
    }
  },

  // Logout session
  async logout() {
    if (!isConfigured) return;
    return await account.deleteSession('current');
  },

  async getCurrentUser() {
    if (!isConfigured) return null;
    try {
      return await account.get();
    } catch {
      return null; // Return null if session doesn't exist/expired
    }
  }
};

// --- Database Service Wrapper ---
export const dbService = {
  // Get database ID and collection IDs
  dbId: import.meta.env.VITE_APPWRITE_DATABASE_ID && import.meta.env.VITE_APPWRITE_DATABASE_ID !== 'portfolioDB'
    ? import.meta.env.VITE_APPWRITE_DATABASE_ID
    : '682ff7e0000dc5cc3841',
  projectsCollectionId: (import.meta.env.VITE_APPWRITE_PROJECTS_COLLECTION_ID && import.meta.env.VITE_APPWRITE_PROJECTS_COLLECTION_ID !== 'projects')
    ? import.meta.env.VITE_APPWRITE_PROJECTS_COLLECTION_ID
    : (import.meta.env.VITE_APPWRITE_COLLECTION_ID || '682ff89d003c74b2896c'),
  messagesCollectionId: import.meta.env.VITE_APPWRITE_MESSAGES_COLLECTION_ID || 'messages',
  profileCollectionId: import.meta.env.VITE_APPWRITE_PROFILE_COLLECTION_ID || 'profile',
  skillsCollectionId: import.meta.env.VITE_APPWRITE_SKILLS_COLLECTION_ID || 'skills',
  experienceCollectionId: import.meta.env.VITE_APPWRITE_EXPERIENCE_COLLECTION_ID || 'experience',
  educationCollectionId: import.meta.env.VITE_APPWRITE_EDUCATION_COLLECTION_ID || 'education',

  // PROJECTS CRUD
  async listProjects() {
    if (!isConfigured) return null;
    try {
      const res = await databases.listDocuments(this.dbId, this.projectsCollectionId);
      return res.documents;
    } catch (err) {
      console.error("Appwrite Projects Fetch Error:", err);
      throw err;
    }
  },

  async createProject(data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.createDocument(
        this.dbId,
        this.projectsCollectionId,
        ID.unique(),
        data
      );
    } catch (err) {
      console.error("Appwrite Create Project Error:", err);
      throw err;
    }
  },

  async updateProject(documentId, data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.updateDocument(
        this.dbId,
        this.projectsCollectionId,
        documentId,
        data
      );
    } catch (err) {
      console.error("Appwrite Update Project Error:", err);
      throw err;
    }
  },

  async deleteProject(documentId) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.deleteDocument(
        this.dbId,
        this.projectsCollectionId,
        documentId
      );
    } catch (err) {
      console.error("Appwrite Delete Project Error:", err);
      throw err;
    }
  },

  // MESSAGES SUBMISSIONS
  async createMessage(data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.createDocument(
        this.dbId,
        this.messagesCollectionId,
        ID.unique(),
        {
          name: data.name,
          email: data.email,
          message: data.message,
          timestamp: new Date().toISOString()
        }
      );
    } catch (err) {
      console.error("Appwrite Create Message Error:", err);
      throw err;
    }
  },

  async listMessages() {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      const res = await databases.listDocuments(this.dbId, this.messagesCollectionId);
      return res.documents;
    } catch (err) {
      console.error("Appwrite Messages Fetch Error:", err);
      throw err;
    }
  },

  async deleteMessage(documentId) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.deleteDocument(
        this.dbId,
        this.messagesCollectionId,
        documentId
      );
    } catch (err) {
      console.error("Appwrite Delete Message Error:", err);
      throw err;
    }
  },

  // PROFILE SERVICE
  async getProfile() {
    if (!isConfigured) return null;
    try {
      const res = await databases.listDocuments(this.dbId, this.profileCollectionId);
      return res.documents[0] || null;
    } catch (err) {
      console.warn("Appwrite Profile Fetch Error (Falling back):", err);
      return null;
    }
  },

  async updateProfile(documentId, data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      if (documentId) {
        return await databases.updateDocument(this.dbId, this.profileCollectionId, documentId, data);
      } else {
        const existing = await this.getProfile();
        if (existing) {
          return await databases.updateDocument(this.dbId, this.profileCollectionId, existing.$id, data);
        } else {
          return await databases.createDocument(this.dbId, this.profileCollectionId, ID.unique(), data);
        }
      }
    } catch (err) {
      console.error("Appwrite Update Profile Error:", err);
      throw err;
    }
  },

  // SKILLS SERVICE
  async listSkills() {
    if (!isConfigured) return null;
    try {
      const res = await databases.listDocuments(this.dbId, this.skillsCollectionId);
      return res.documents;
    } catch (err) {
      console.warn("Appwrite Skills Fetch Error (Falling back):", err);
      return null;
    }
  },

  async createSkill(data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.createDocument(this.dbId, this.skillsCollectionId, ID.unique(), data);
    } catch (err) {
      console.error("Appwrite Create Skill Error:", err);
      throw err;
    }
  },

  async updateSkill(documentId, data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.updateDocument(this.dbId, this.skillsCollectionId, documentId, data);
    } catch (err) {
      console.error("Appwrite Update Skill Error:", err);
      throw err;
    }
  },

  async deleteSkill(documentId) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.deleteDocument(this.dbId, this.skillsCollectionId, documentId);
    } catch (err) {
      console.error("Appwrite Delete Skill Error:", err);
      throw err;
    }
  },

  // EXPERIENCE SERVICE
  async listExperience() {
    if (!isConfigured) return null;
    try {
      const res = await databases.listDocuments(this.dbId, this.experienceCollectionId);
      return res.documents;
    } catch (err) {
      console.warn("Appwrite Experience Fetch Error (Falling back):", err);
      return null;
    }
  },

  async createExperience(data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.createDocument(this.dbId, this.experienceCollectionId, ID.unique(), data);
    } catch (err) {
      console.error("Appwrite Create Experience Error:", err);
      throw err;
    }
  },

  async updateExperience(documentId, data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.updateDocument(this.dbId, this.experienceCollectionId, documentId, data);
    } catch (err) {
      console.error("Appwrite Update Experience Error:", err);
      throw err;
    }
  },

  async deleteExperience(documentId) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.deleteDocument(this.dbId, this.experienceCollectionId, documentId);
    } catch (err) {
      console.error("Appwrite Delete Experience Error:", err);
      throw err;
    }
  },

  // EDUCATION SERVICE
  async listEducation() {
    if (!isConfigured) return null;
    try {
      const res = await databases.listDocuments(this.dbId, this.educationCollectionId);
      return res.documents;
    } catch (err) {
      console.warn("Appwrite Education Fetch Error (Falling back):", err);
      return null;
    }
  },

  async createEducation(data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.createDocument(this.dbId, this.educationCollectionId, ID.unique(), data);
    } catch (err) {
      console.error("Appwrite Create Education Error:", err);
      throw err;
    }
  },

  async updateEducation(documentId, data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.updateDocument(this.dbId, this.educationCollectionId, documentId, data);
    } catch (err) {
      console.error("Appwrite Update Education Error:", err);
      throw err;
    }
  },

  async deleteEducation(documentId) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.deleteDocument(this.dbId, this.educationCollectionId, documentId);
    } catch (err) {
      console.error("Appwrite Delete Education Error:", err);
      throw err;
    }
  },

  // BLOG COLLECTION CRUD
  blogCollectionId: import.meta.env.VITE_APPWRITE_BLOG_COLLECTION_ID || 'blog',

  async listBlogPosts() {
    if (!isConfigured) return null;
    try {
      const res = await databases.listDocuments(this.dbId, this.blogCollectionId);
      return res.documents;
    } catch (err) {
      console.error("Appwrite Blog Posts Fetch Error:", err);
      if (err.code === 401 || err.code === 403) {
        console.warn("Appwrite Database TIP: This is likely a permission issue. Go to your Appwrite Console -> Database -> blog Collection -> Settings, add the role 'Any', and tick 'Read' permission so guest visitors can view blog posts!");
      } else if (err.code === 404) {
        console.warn("Appwrite Database TIP: Collection 'blog' not found. Ensure you have created the collection in your Appwrite console.");
      }
      throw err;
    }
  },

  async createBlogPost(data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.createDocument(
        this.dbId,
        this.blogCollectionId,
        ID.unique(),
        {
          title: data.title,
          content: data.content,
          slug: data.slug,
          publishedAt: new Date().toISOString()
        }
      );
    } catch (err) {
      console.error("Appwrite Create Blog Post Error:", err);
      throw err;
    }
  },

  async updateBlogPost(documentId, data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.updateDocument(
        this.dbId,
        this.blogCollectionId,
        documentId,
        {
          title: data.title,
          content: data.content,
          slug: data.slug,
          publishedAt: data.publishedAt || new Date().toISOString()
        }
      );
    } catch (err) {
      console.error("Appwrite Update Blog Post Error:", err);
      throw err;
    }
  },

  async deleteBlogPost(documentId) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.deleteDocument(
        this.dbId,
        this.blogCollectionId,
        documentId
      );
    } catch (err) {
      console.error("Appwrite Delete Blog Post Error:", err);
      throw err;
    }
  },

  // RESUMES COLLECTION CRUD
  resumesCollectionId: import.meta.env.VITE_APPWRITE_RESUMES_COLLECTION_ID || 'resumes',

  async listResumes() {
    if (!isConfigured) return null;
    try {
      const res = await databases.listDocuments(this.dbId, this.resumesCollectionId);
      return res.documents;
    } catch (err) {
      console.error("Appwrite Resumes Fetch Error:", err);
      throw err;
    }
  },

  async createResume(data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.createDocument(
        this.dbId,
        this.resumesCollectionId,
        ID.unique(),
        {
          fileId: data.fileId,
          fileName: data.fileName,
          isActive: data.isActive,
          uploadedAt: new Date().toISOString()
        }
      );
    } catch (err) {
      console.error("Appwrite Create Resume Error:", err);
      throw err;
    }
  },

  async updateResume(documentId, data) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.updateDocument(
        this.dbId,
        this.resumesCollectionId,
        documentId,
        data
      );
    } catch (err) {
      console.error("Appwrite Update Resume Error:", err);
      throw err;
    }
  },

  async deleteResume(documentId) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await databases.deleteDocument(
        this.dbId,
        this.resumesCollectionId,
        documentId
      );
    } catch (err) {
      console.error("Appwrite Delete Resume Error:", err);
      throw err;
    }
  },

  // Helper to retrieve the active resume's storage link from the database
  async getActiveResume() {
    // If Appwrite is not configured yet, fallback to the local static PDF
    if (!isConfigured) return '/resume.pdf';
    try {
      // Query the 'resumes' collection for the single document where isActive is true
      const res = await databases.listDocuments(this.dbId, this.resumesCollectionId, [
        Query.equal('isActive', true),
        Query.limit(1)
      ]);
      // If a document is found, resolve its Appwrite storage file ID and return its preview/view URL
      if (res.documents && res.documents.length > 0) {
        const doc = res.documents[0];
        return storageService.getFileView(doc.fileId);
      }
      // If no active resume is set in the database, default to local PDF
      return '/resume.pdf';
    } catch (err) {
      // If any database or server error occurs, catch it and fallback to the local PDF safely
      console.warn("Could not load active resume, using local fallback:", err);
      return '/resume.pdf';
    }
  }
};

// --- Storage Service Wrapper ---
export const storageService = {
  bucketId: import.meta.env.VITE_APPWRITE_BUCKET_ID || '69bd944d0006e098eb00',

  async uploadFile(file) {
    if (!isConfigured) throw new Error("Appwrite is not configured.");
    try {
      return await storage.createFile(this.bucketId, ID.unique(), file);
    } catch (err) {
      console.error("Appwrite Upload File Error:", err);
      throw err;
    }
  },

  async deleteFile(fileId) {
    if (!isConfigured) return;
    try {
      return await storage.deleteFile(this.bucketId, fileId);
    } catch (err) {
      console.error("Appwrite Delete File Error:", err);
      throw err;
    }
  },

  getFilePreview(fileId) {
    if (!isConfigured || !fileId) return '';
    try {
      return storage.getFilePreview(this.bucketId, fileId).toString();
    } catch (err) {
      console.error("Appwrite Get File Preview Error:", err);
      return '';
    }
  },

  getFileView(fileId) {
    if (!isConfigured || !fileId) return '';
    try {
      return storage.getFileView(this.bucketId, fileId).toString();
    } catch (err) {
      console.error("Appwrite Get File View Error:", err);
      return '';
    }
  },

  getFileDownload(fileId) {
    if (!isConfigured || !fileId) return '';
    try {
      return storage.getFileDownload(this.bucketId, fileId).toString();
    } catch (err) {
      console.error("Appwrite Get File Download Error:", err);
      return '';
    }
  }
};
