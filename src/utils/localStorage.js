// LocalStorage Utility - No Backend Required

// Initialize data in localStorage if not exists
export const initializeData = () => {
  if (!localStorage.getItem('residents')) {
    localStorage.setItem('residents', JSON.stringify([]));
  }
  if (!localStorage.getItem('households')) {
    localStorage.setItem('households', JSON.stringify([]));
  }
  if (!localStorage.getItem('requests')) {
    localStorage.setItem('requests', JSON.stringify([]));
  }
  if (!localStorage.getItem('blotters')) {
    localStorage.setItem('blotters', JSON.stringify([]));
  }
  if (!localStorage.getItem('announcements')) {
    localStorage.setItem('announcements', JSON.stringify([]));
  }
  if (!localStorage.getItem('services')) {
    localStorage.setItem('services', JSON.stringify([]));
  }
  if (!localStorage.getItem('staff')) {
    localStorage.setItem('staff', JSON.stringify([]));
  }
  if (!localStorage.getItem('activityLogs')) {
    localStorage.setItem('activityLogs', JSON.stringify([]));
  }
  if (!localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify([]));
  }
};

// Generic CRUD functions
export const getItems = (key) => {
  const items = localStorage.getItem(key);
  return items ? JSON.parse(items) : [];
};

export const addItem = (key, item) => {
  const items = getItems(key);
  const newItem = {
    ...item,
    id: generateId(key),
    createdAt: new Date().toISOString()
  };
  items.push(newItem);
  localStorage.setItem(key, JSON.stringify(items));
  return newItem;
};

export const updateItem = (key, id, updatedItem) => {
  const items = getItems(key);
  const index = items.findIndex(item => item.id === id);
  if (index !== -1) {
    items[index] = { ...items[index], ...updatedItem, updatedAt: new Date().toISOString() };
    localStorage.setItem(key, JSON.stringify(items));
    return items[index];
  }
  return null;
};

export const deleteItem = (key, id) => {
  const items = getItems(key);
  const filtered = items.filter(item => item.id !== id);
  localStorage.setItem(key, JSON.stringify(filtered));
  return filtered;
};

export const getItemById = (key, id) => {
  const items = getItems(key);
  return items.find(item => item.id === id);
};

// Generate simple ID
const generateId = (prefix) => {
  return prefix.slice(0, 3).toUpperCase() + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
};

// Load mock data into localStorage (for first time)
export const loadMockData = () => {
  import('../data/mockData').then(({
    mockResidents,
    mockHouseholds,
    mockRequests,
    mockBlotters,
    mockAnnouncements,
    mockServices,
    mockStaff,
    mockActivityLogs
  }) => {
    if (getItems('residents').length === 0) {
      localStorage.setItem('residents', JSON.stringify(mockResidents));
    }
    if (getItems('households').length === 0) {
      localStorage.setItem('households', JSON.stringify(mockHouseholds));
    }
    if (getItems('requests').length === 0) {
      localStorage.setItem('requests', JSON.stringify(mockRequests));
    }
    if (getItems('blotters').length === 0) {
      localStorage.setItem('blotters', JSON.stringify(mockBlotters));
    }
    if (getItems('announcements').length === 0) {
      localStorage.setItem('announcements', JSON.stringify(mockAnnouncements));
    }
    if (getItems('services').length === 0) {
      localStorage.setItem('services', JSON.stringify(mockServices));
    }
    if (getItems('staff').length === 0) {
      localStorage.setItem('staff', JSON.stringify(mockStaff));
    }
    if (getItems('activityLogs').length === 0) {
      localStorage.setItem('activityLogs', JSON.stringify(mockActivityLogs));
    }
  });
};