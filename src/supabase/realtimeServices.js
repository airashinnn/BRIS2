import { database } from "./config";
import { ref, get, set, update, remove, push, query, orderByChild, equalTo, onValue, off } from "firebase/database";

// ============ HELPER FUNCTIONS ============

// Convert Firebase object to array with IDs
const snapshotToArray = (snapshot) => {
  if (!snapshot.exists()) return [];
  const data = snapshot.val();
  return Object.keys(data).map(key => ({
    id: key,
    ...data[key]
  }));
};

// ============ RESIDENTS ============

export const getResidents = async () => {
  try {
    const residentsRef = ref(database, 'residents');
    const snapshot = await get(residentsRef);
    return snapshotToArray(snapshot);
  } catch (error) {
    console.error("Error getting residents:", error);
    return [];
  }
};

export const getResidentById = async (id) => {
  try {
    const residentRef = ref(database, `residents/${id}`);
    const snapshot = await get(residentRef);
    return snapshot.exists() ? { id, ...snapshot.val() } : null;
  } catch (error) {
    console.error("Error getting resident:", error);
    return null;
  }
};

export const getResidentByUserId = async (userId) => {
  try {
    const residentRef = ref(database, `residents/${userId}`);
    const snapshot = await get(residentRef);
    return snapshot.exists() ? { id: userId, ...snapshot.val() } : null;
  } catch (error) {
    console.error("Error getting resident by user ID:", error);
    return null;
  }
};

export const addResident = async (residentData) => {
  try {
    const residentsRef = ref(database, 'residents');
    const newRef = push(residentsRef);
    const newData = {
      ...residentData,
      id: newRef.key,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await set(newRef, newData);
    return newData;
  } catch (error) {
    console.error("Error adding resident:", error);
    throw error;
  }
};

export const updateResident = async (id, residentData) => {
  try {
    const residentRef = ref(database, `residents/${id}`);
    await update(residentRef, {
      ...residentData,
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Error updating resident:", error);
    throw error;
  }
};

export const deleteResident = async (id) => {
  try {
    const residentRef = ref(database, `residents/${id}`);
    await remove(residentRef);
    return true;
  } catch (error) {
    console.error("Error deleting resident:", error);
    throw error;
  }
};

// ============ HOUSEHOLDS ============

export const getHouseholds = async () => {
  try {
    const householdsRef = ref(database, 'households');
    const snapshot = await get(householdsRef);
    return snapshotToArray(snapshot);
  } catch (error) {
    console.error("Error getting households:", error);
    return [];
  }
};

export const getHouseholdById = async (id) => {
  try {
    const householdRef = ref(database, `households/${id}`);
    const snapshot = await get(householdRef);
    return snapshot.exists() ? { id, ...snapshot.val() } : null;
  } catch (error) {
    console.error("Error getting household:", error);
    return null;
  }
};

export const getHouseholdsByResident = async (residentId) => {
  try {
    const householdsRef = ref(database, 'households');
    const snapshot = await get(householdsRef);
    const households = snapshotToArray(snapshot);
    return households.filter(h => h.members?.includes(residentId));
  } catch (error) {
    console.error("Error getting households by resident:", error);
    return [];
  }
};

export const addHousehold = async (householdData) => {
  try {
    const householdsRef = ref(database, 'households');
    const newRef = push(householdsRef);
    const newData = {
      ...householdData,
      id: newRef.key,
      createdAt: new Date().toISOString()
    };
    await set(newRef, newData);
    return newData;
  } catch (error) {
    console.error("Error adding household:", error);
    throw error;
  }
};

// ============ REQUESTS ============

export const getRequests = async () => {
  try {
    const requestsRef = ref(database, 'requests');
    const snapshot = await get(requestsRef);
    const requests = snapshotToArray(snapshot);
    return requests.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    console.error("Error getting requests:", error);
    return [];
  }
};

export const getRequestById = async (id) => {
  try {
    const requestRef = ref(database, `requests/${id}`);
    const snapshot = await get(requestRef);
    return snapshot.exists() ? { id, ...snapshot.val() } : null;
  } catch (error) {
    console.error("Error getting request:", error);
    return null;
  }
};

export const getRequestsByResident = async (residentId) => {
  try {
    const requestsRef = ref(database, 'requests');
    const residentQuery = query(requestsRef, orderByChild('residentId'), equalTo(residentId));
    const snapshot = await get(residentQuery);
    const requests = snapshotToArray(snapshot);
    return requests.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    console.error("Error getting resident requests:", error);
    return [];
  }
};

export const getRequestsByStatus = async (status) => {
  try {
    const requestsRef = ref(database, 'requests');
    const statusQuery = query(requestsRef, orderByChild('status'), equalTo(status));
    const snapshot = await get(statusQuery);
    return snapshotToArray(snapshot);
  } catch (error) {
    console.error("Error getting requests by status:", error);
    return [];
  }
};

export const addRequest = async (requestData) => {
  try {
    const requestsRef = ref(database, 'requests');
    const newRef = push(requestsRef);
    const newData = {
      ...requestData,
      id: newRef.key,
      status: requestData.status || 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await set(newRef, newData);
    return newData;
  } catch (error) {
    console.error("Error adding request:", error);
    throw error;
  }
};

export const updateRequestStatus = async (id, status, processedBy = null) => {
  try {
    const requestRef = ref(database, `requests/${id}`);
    const updateData = {
      status,
      updatedAt: new Date().toISOString()
    };
    if (processedBy) {
      updateData.processedBy = processedBy;
      if (status === 'completed') {
        updateData.completedAt = new Date().toISOString();
      }
    }
    await update(requestRef, updateData);
    return true;
  } catch (error) {
    console.error("Error updating request:", error);
    throw error;
  }
};

export const deleteRequest = async (id) => {
  try {
    const requestRef = ref(database, `requests/${id}`);
    await remove(requestRef);
    return true;
  } catch (error) {
    console.error("Error deleting request:", error);
    throw error;
  }
};

// ============ ANNOUNCEMENTS ============

export const getAnnouncements = async () => {
  try {
    const announcementsRef = ref(database, 'announcements');
    const snapshot = await get(announcementsRef);
    const announcements = snapshotToArray(snapshot);
    return announcements.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    console.error("Error getting announcements:", error);
    return [];
  }
};

export const getActiveAnnouncements = async () => {
  try {
    const announcements = await getAnnouncements();
    return announcements.filter(a => a.status === 'active');
  } catch (error) {
    console.error("Error getting active announcements:", error);
    return [];
  }
};

export const addAnnouncement = async (announcementData) => {
  try {
    const announcementsRef = ref(database, 'announcements');
    const newRef = push(announcementsRef);
    const newData = {
      ...announcementData,
      id: newRef.key,
      status: announcementData.status || 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await set(newRef, newData);
    return newData;
  } catch (error) {
    console.error("Error adding announcement:", error);
    throw error;
  }
};

export const updateAnnouncement = async (id, announcementData) => {
  try {
    const announcementRef = ref(database, `announcements/${id}`);
    await update(announcementRef, {
      ...announcementData,
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Error updating announcement:", error);
    throw error;
  }
};

export const deleteAnnouncement = async (id) => {
  try {
    const announcementRef = ref(database, `announcements/${id}`);
    await remove(announcementRef);
    return true;
  } catch (error) {
    console.error("Error deleting announcement:", error);
    throw error;
  }
};

// ============ STAFF ============

export const getStaff = async () => {
  try {
    const staffRef = ref(database, 'staff');
    const snapshot = await get(staffRef);
    return snapshotToArray(snapshot);
  } catch (error) {
    console.error("Error getting staff:", error);
    return [];
  }
};

export const getStaffById = async (id) => {
  try {
    const staffRef = ref(database, `staff/${id}`);
    const snapshot = await get(staffRef);
    return snapshot.exists() ? { id, ...snapshot.val() } : null;
  } catch (error) {
    console.error("Error getting staff:", error);
    return null;
  }
};

export const getStaffByUserId = async (userId) => {
  try {
    const staffRef = ref(database, `staff/${userId}`);
    const snapshot = await get(staffRef);
    return snapshot.exists() ? { id: userId, ...snapshot.val() } : null;
  } catch (error) {
    console.error("Error getting staff by user ID:", error);
    return null;
  }
};

export const addStaff = async (staffData) => {
  try {
    const staffRef = ref(database, 'staff');
    const newRef = push(staffRef);
    const newData = {
      ...staffData,
      id: newRef.key,
      status: staffData.status || 'active',
      createdAt: new Date().toISOString()
    };
    await set(newRef, newData);
    return newData;
  } catch (error) {
    console.error("Error adding staff:", error);
    throw error;
  }
};

export const updateStaff = async (id, staffData) => {
  try {
    const staffRef = ref(database, `staff/${id}`);
    await update(staffRef, {
      ...staffData,
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Error updating staff:", error);
    throw error;
  }
};

export const deleteStaff = async (id) => {
  try {
    const staffRef = ref(database, `staff/${id}`);
    await remove(staffRef);
    return true;
  } catch (error) {
    console.error("Error deleting staff:", error);
    throw error;
  }
};

// ============ ACTIVITY LOGS ============

export const addActivityLog = async (logData) => {
  try {
    const logsRef = ref(database, 'activityLogs');
    const newRef = push(logsRef);
    await set(newRef, {
      ...logData,
      id: newRef.key,
      timestamp: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Error adding activity log:", error);
    return false;
  }
};

export const getActivityLogs = async (limitCount = 50) => {
  try {
    const logsRef = ref(database, 'activityLogs');
    const snapshot = await get(logsRef);
    
    if (!snapshot.exists()) return [];
    
    const logsData = snapshot.val();
    const logsArray = Object.keys(logsData).map(key => ({
      id: key,
      ...logsData[key]
    }));
    
    // Sort by timestamp descending
    const sortedLogs = logsArray.sort((a, b) => {
      const dateA = a.timestamp || '';
      const dateB = b.timestamp || '';
      return dateB.localeCompare(dateA);
    });
    
    return sortedLogs.slice(0, limitCount);
  } catch (error) {
    console.error("Error getting activity logs:", error);
    return [];
  }
};

export const getActivityLogsByStaff = async (staffId, limitCount = 20) => {
  try {
    const logs = await getActivityLogs(100);
    const staffLogs = logs.filter(log => log.staffId === staffId);
    return staffLogs.slice(0, limitCount);
  } catch (error) {
    console.error("Error getting staff activity logs:", error);
    return [];
  }
};

// ============ SERVICES ============

export const getServices = async () => {
  try {
    const servicesRef = ref(database, 'services');
    const snapshot = await get(servicesRef);
    return snapshotToArray(snapshot);
  } catch (error) {
    console.error("Error getting services:", error);
    return [];
  }
};

export const getServiceById = async (id) => {
  try {
    const serviceRef = ref(database, `services/${id}`);
    const snapshot = await get(serviceRef);
    return snapshot.exists() ? { id, ...snapshot.val() } : null;
  } catch (error) {
    console.error("Error getting service:", error);
    return null;
  }
};

export const addService = async (serviceData) => {
  try {
    const servicesRef = ref(database, 'services');
    const newRef = push(servicesRef);
    const newData = {
      ...serviceData,
      id: newRef.key,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    await set(newRef, newData);
    return newData;
  } catch (error) {
    console.error("Error adding service:", error);
    throw error;
  }
};

export const updateService = async (id, serviceData) => {
  try {
    const serviceRef = ref(database, `services/${id}`);
    await update(serviceRef, serviceData);
    return true;
  } catch (error) {
    console.error("Error updating service:", error);
    throw error;
  }
};

export const deleteService = async (id) => {
  try {
    const serviceRef = ref(database, `services/${id}`);
    await remove(serviceRef);
    return true;
  } catch (error) {
    console.error("Error deleting service:", error);
    throw error;
  }
};

// ============ NOTIFICATIONS ============

export const getNotifications = async (residentId) => {
  try {
    const notificationsRef = ref(database, 'notifications');
    const notificationsQuery = query(notificationsRef, orderByChild('residentId'), equalTo(residentId));
    const snapshot = await get(notificationsQuery);
    
    if (!snapshot.exists()) return [];
    
    const notificationsData = snapshot.val();
    const notificationsArray = Object.keys(notificationsData).map(key => ({
      id: key,
      ...notificationsData[key]
    }));
    
    return notificationsArray.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    console.error("Error getting notifications:", error);
    return [];
  }
};

export const getUnreadNotificationsCount = async (residentId) => {
  try {
    const notifications = await getNotifications(residentId);
    return notifications.filter(n => !n.read).length;
  } catch (error) {
    console.error("Error getting unread count:", error);
    return 0;
  }
};

export const addNotification = async (notificationData) => {
  try {
    const notificationsRef = ref(database, 'notifications');
    const newRef = push(notificationsRef);
    const newData = {
      ...notificationData,
      id: newRef.key,
      read: false,
      createdAt: new Date().toISOString()
    };
    await set(newRef, newData);
    return newData;
  } catch (error) {
    console.error("Error adding notification:", error);
    throw error;
  }
};

export const markNotificationAsRead = async (id) => {
  try {
    const notificationRef = ref(database, `notifications/${id}`);
    await update(notificationRef, {
      read: true,
      readAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw error;
  }
};

export const markAllNotificationsAsRead = async (residentId) => {
  try {
    const notifications = await getNotifications(residentId);
    const unreadNotifications = notifications.filter(n => !n.read);
    
    for (const notification of unreadNotifications) {
      await markNotificationAsRead(notification.id);
    }
    return true;
  } catch (error) {
    console.error("Error marking all as read:", error);
    throw error;
  }
};

export const deleteNotification = async (id) => {
  try {
    const notificationRef = ref(database, `notifications/${id}`);
    await remove(notificationRef);
    return true;
  } catch (error) {
    console.error("Error deleting notification:", error);
    throw error;
  }
};

// Listen to notifications in real-time
export const listenToNotifications = (residentId, callback) => {
  const notificationsRef = ref(database, 'notifications');
  const notificationsQuery = query(notificationsRef, orderByChild('residentId'), equalTo(residentId));
  
  const listener = onValue(notificationsQuery, (snapshot) => {
    if (!snapshot.exists()) {
      callback([]);
      return;
    }
    
    const notificationsData = snapshot.val();
    const notificationsArray = Object.keys(notificationsData).map(key => ({
      id: key,
      ...notificationsData[key]
    }));
    
    callback(notificationsArray.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')));
  });
  
  return () => off(notificationsQuery, 'value', listener);
};