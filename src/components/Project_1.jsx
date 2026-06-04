import { useEffect } from 'react';
import { databases } from '../appwriteConfig';

export default function Project1() {
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await databases.listDocuments(
          '682ff7e0000dc5cc3841',
          '682ff89d003c74b2896c'
        );
        console.log("APPWRITE DATA RETURNED SUCCESSFULLY:", response.documents);
      } catch (error) {
        console.error("DATABASE CONNECTION CRASHED:", error);
      }
    };
    fetchProjects();
  }, []);

  return null;
}