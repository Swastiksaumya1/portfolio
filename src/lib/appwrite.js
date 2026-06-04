import { Client, Databases, Account, ID } from 'appwrite';

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT || import.meta.env.VITE_APPWRITE_URL || 'https://cloud.appwrite.io/v1';
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID;

// Instantiate the Appwrite client
const client = new Client();

let databases = null;
let account = null;
let isConfigured = false;

// Only set client parameters if Project ID is valid and not placeholder
if (projectId && projectId !== 'your_project_id_here' && !projectId.startsWith('66432b00000000')) {
  client.setEndpoint(endpoint).setProject(projectId);
  databases = new Databases(client);
  account = new Account(client);
  isConfigured = true;
} else {
  console.warn("Appwrite VITE_APPWRITE_PROJECT_ID is missing or using placeholder! Running in dynamic fallback mode.");
}

// Fallback to local hardcoded data if Appwrite is not configured
export const checkAppwriteConfig = () => isConfigured;

export { client, databases, account, ID };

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
  }
};
