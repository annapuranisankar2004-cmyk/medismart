
import { Medication } from '../types';

const LOCAL_STORAGE_KEY = 'smartmed_db_backup';

export const storageService = {
  // Save to both LocalStorage (Backup) and try Backend
  saveMedication: async (med: Omit<Medication, 'id'>): Promise<Medication | null> => {
    let savedMed: Medication | null = null;

    // 1. Try to Save to Backend (Short Timeout)
    try {
      const response = await fetch('http://localhost:5000/api/medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(med),
        signal: AbortSignal.timeout(1000)
      });
      if (response.ok) {
        const result = await response.json();
        savedMed = { ...med, id: result.id } as Medication;
      }
    } catch (e) {
      // Backend failed, handle silently and proceed to local cache
    }

    // 2. Fallback to Local only
    if (!savedMed) {
      savedMed = { ...med, id: `local-${Date.now()}` } as Medication;
    }
    
    storageService.updateLocalCache(savedMed);
    return savedMed;
  },

  getAllMedications: async (): Promise<Medication[]> => {
    try {
      const response = await fetch('http://localhost:5000/api/medications', {
        signal: AbortSignal.timeout(1000)
      });
      if (response.ok) {
        const meds = await response.json();
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(meds));
        return meds;
      }
    } catch (e) {
      // Quietly fall back to local
    }
    
    const local = localStorage.getItem(LOCAL_STORAGE_KEY);
    return local ? JSON.parse(local) : [];
  },

  updateLocalCache: (med: Medication) => {
    const local = localStorage.getItem(LOCAL_STORAGE_KEY);
    let meds: Medication[] = local ? JSON.parse(local) : [];
    const index = meds.findIndex(m => m.id === med.id);
    if (index >= 0) {
      meds[index] = med;
    } else {
      meds.push(med);
    }
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(meds));
  },

  deleteMedication: async (id: string): Promise<boolean> => {
    try {
      await fetch(`http://localhost:5000/api/medications/${id}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(1000)
      });
    } catch (e) {
      // Handled silently
    }

    // Always clean local cache
    const local = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (local) {
      const meds = JSON.parse(local).filter((m: Medication) => m.id !== id);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(meds));
    }
    return true;
  }
};
