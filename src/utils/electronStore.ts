const isElectron = () => {
  return typeof window !== "undefined" && !!window.electronApi;
};

export const electronStore = {
  async get(key: string): Promise<any> {
    if (isElectron()) {
      try {
        return await window.electronApi.store.get(key);
      } catch (error) {
        console.error("Error getting from electron store:", error);
      }
    }
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  },

  async set(key: string, value: any): Promise<void> {
    if (isElectron()) {
      try {
        await window.electronApi.store.set(key, value);
      } catch (error) {
        console.error("Error setting to electron store:", error);
      }
    }
    localStorage.setItem(key, JSON.stringify(value));
  },

  async delete(key: string): Promise<void> {
    if (isElectron()) {
      try {
        await window.electronApi.store.delete(key);
      } catch (error) {
        console.error("Error deleting from electron store:", error);
      }
    }
    localStorage.removeItem(key);
  },

  async has(key: string): Promise<boolean> {
    if (isElectron()) {
      try {
        return await window.electronApi.store.has(key);
      } catch (error) {
        console.error("Error checking electron store:", error);
      }
    }
    return localStorage.getItem(key) !== null;
  },

  async clear(): Promise<void> {
    if (isElectron()) {
      try {
        await window.electronApi.store.clear();
      } catch (error) {
        console.error("Error clearing electron store:", error);
      }
    }
    localStorage.clear();
  },
};
