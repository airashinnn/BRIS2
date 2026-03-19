import { supabase } from './config'

// ============ HELPER FUNCTIONS ============

const handleResponse = (data, error) => {
  if (error) throw error
  return data
}

// ============ RESIDENTS ============

export const getResidents = async () => {
  try {
    const { data, error } = await supabase
      .from('residents')
      .select('*')
      .order('created_at', { ascending: false })
    
    return handleResponse(data, error) || []
  } catch (error) {
    console.error("Error getting residents:", error)
    return []
  }
}

export const getResidentById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('residents')
      .select('*')
      .eq('id', id)
      .single()
    
    return handleResponse(data, error)
  } catch (error) {
    console.error("Error getting resident:", error)
    return null
  }
}

// Get resident by user ID (from auth)
export const getResidentByUserId = async (userId) => {
  try {
    if (!userId) return null
    
    const { data, error } = await supabase
      .from('residents')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error getting resident by user ID:", error)
    return null
  }
}

export const addResident = async (residentData) => {
  try {
    const { data, error } = await supabase
      .from('residents')
      .insert([{
        id: residentData.id,
        name: residentData.name,
        age: residentData.age,
        gender: residentData.gender,
        address: residentData.address,
        occupation: residentData.occupation,
        is_voter: residentData.is_voter || residentData.voterStatus === 'Registered',
        is_senior: residentData.is_senior || residentData.seniorCitizen || false,
        is_pwd: residentData.is_pwd || residentData.pwd || false,
        birthdate: residentData.birthdate,
        civil_status: residentData.civil_status || residentData.civilStatus,
        phone: residentData.phone,
        email: residentData.email,
        profile_picture: residentData.profile_picture || null,
        created_at: new Date().toISOString()
      }])
      .select()
      .single()
    
    return handleResponse(data, error)
  } catch (error) {
    console.error("Error adding resident:", error)
    throw error
  }
}

// UPDATED: May birthdate na ulit
export const updateResident = async (id, residentData) => {
  try {
    const updateData = {
      name: residentData.name,
      age: residentData.age,
      gender: residentData.gender,
      address: residentData.address,
      occupation: residentData.occupation,
      is_voter: residentData.is_voter || residentData.voterStatus === 'Registered',
      is_senior: residentData.is_senior || residentData.seniorCitizen || false,
      is_pwd: residentData.is_pwd || residentData.pwd || false,
      birthdate: residentData.birthdate, // <- Binalik na ito
      phone: residentData.phone,
      email: residentData.email
    }

    // Add civil_status if provided
    if (residentData.civil_status || residentData.civilStatus) {
      updateData.civil_status = residentData.civil_status || residentData.civilStatus
    }

    // Add profile_picture if provided
    if (residentData.profile_picture !== undefined) {
      updateData.profile_picture = residentData.profile_picture
    }

    const { data, error } = await supabase
      .from('residents')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error updating resident:", error)
    throw error
  }
}

// Keep this function for updating only profile picture (mas safe gamitin)
export const updateProfilePicture = async (id, profilePictureUrl) => {
  try {
    const { data, error } = await supabase
      .from('residents')
      .update({ profile_picture: profilePictureUrl })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error updating profile picture:", error)
    throw error
  }
}

export const deleteResident = async (id) => {
  try {
    const { error } = await supabase
      .from('residents')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error("Error deleting resident:", error)
    throw error
  }
}

// ============ REQUESTS ============

export const getRequests = async () => {
  try {
    const { data, error } = await supabase
      .from('requests')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error getting requests:", error)
    return []
  }
}

export const getRequestById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('requests')
      .select('*')
      .eq('id', id)
      .single()
    
    return handleResponse(data, error)
  } catch (error) {
    console.error("Error getting request:", error)
    return null
  }
}

export const getRequestsByResident = async (userId) => {
  try {
    if (!userId) {
      return []
    }
    
    const { data, error } = await supabase
      .from('requests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error getting resident requests:", error)
    return []
  }
}

export const getRequestsByStatus = async (status) => {
  try {
    const { data, error } = await supabase
      .from('requests')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false })
    
    return handleResponse(data, error) || []
  } catch (error) {
    console.error("Error getting requests by status:", error)
    return []
  }
}

export const addRequest = async (requestData) => {
  try {
    const newRequest = {
      user_id: requestData.residentId || requestData.user_id,
      name: requestData.residentName || requestData.fullName || requestData.name,
      type: requestData.serviceName || requestData.requestType || requestData.type,
      date: requestData.date || new Date().toLocaleDateString(),
      purpose: requestData.purpose,
      status: requestData.status || 'pending',
      timestamp: Date.now(),
      created_at: new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('requests')
      .insert([newRequest])
      .select()
      .single()
    
    return handleResponse(data, error)
  } catch (error) {
    console.error("Error adding request:", error)
    throw error
  }
}

export const updateRequest = async (id, requestData) => {
  try {
    const updateData = {}
    
    if (requestData.name) updateData.name = requestData.name
    if (requestData.type) updateData.type = requestData.type
    if (requestData.purpose) updateData.purpose = requestData.purpose
    if (requestData.status) updateData.status = requestData.status
    if (requestData.date) updateData.date = requestData.date
    if (requestData.rejection_reason) updateData.rejection_reason = requestData.rejection_reason
    
    const { data, error } = await supabase
      .from('requests')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error updating request:", error)
    throw error
  }
}

export const updateRequestStatus = async (id, status, processedBy = null, processedByName = null) => {
  try {
    const updateData = { status }
    
    const { data, error } = await supabase
      .from('requests')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error updating request status:", error)
    throw error
  }
}

export const deleteRequest = async (id) => {
  try {
    const { error } = await supabase
      .from('requests')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error("Error deleting request:", error)
    throw error
  }
}

// ============ ANNOUNCEMENTS ============

export const getAnnouncements = async () => {
  try {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
    
    return handleResponse(data, error) || []
  } catch (error) {
    console.error("Error getting announcements:", error)
    return []
  }
}

export const addAnnouncement = async (announcementData) => {
  try {
    const { data, error } = await supabase
      .from('announcements')
      .insert([{
        title: announcementData.title,
        content: announcementData.content,
        category: announcementData.category,
        priority: announcementData.priority || 'medium',
        author: announcementData.author,
        date: announcementData.date || new Date().toLocaleDateString(),
        image_url: announcementData.image_url || null,
        timestamp: Date.now(),
        created_at: new Date().toISOString()
      }])
      .select()
      .single()
    
    return handleResponse(data, error)
  } catch (error) {
    console.error("Error adding announcement:", error)
    throw error
  }
}

export const updateAnnouncement = async (id, announcementData) => {
  try {
    const { data, error } = await supabase
      .from('announcements')
      .update({
        title: announcementData.title,
        content: announcementData.content,
        category: announcementData.category,
        priority: announcementData.priority,
        date: announcementData.date,
        image_url: announcementData.image_url
      })
      .eq('id', id)
      .select()
      .single()
    
    return handleResponse(data, error)
  } catch (error) {
    console.error("Error updating announcement:", error)
    throw error
  }
}

export const deleteAnnouncement = async (id) => {
  try {
    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error("Error deleting announcement:", error)
    throw error
  }
}

// ============ HOUSEHOLDS ============

export const getHouseholds = async () => {
  try {
    const { data, error } = await supabase
      .from('households')
      .select('*')
      .order('created_at', { ascending: false })
    
    return handleResponse(data, error) || []
  } catch (error) {
    console.error("Error getting households:", error)
    return []
  }
}

export const getHouseholdById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('households')
      .select('*')
      .eq('id', id)
      .single()
    
    return handleResponse(data, error)
  } catch (error) {
    console.error("Error getting household:", error)
    return null
  }
}

export const addHousehold = async (householdData) => {
  try {
    const { data, error } = await supabase
      .from('households')
      .insert([{
        name: householdData.head || householdData.name,
        address: householdData.address,
        members: householdData.members || [],
        created_at: new Date().toISOString()
      }])
      .select()
      .single()
    
    return handleResponse(data, error)
  } catch (error) {
    console.error("Error adding household:", error)
    throw error
  }
}

export const updateHousehold = async (id, householdData) => {
  try {
    const { data, error } = await supabase
      .from('households')
      .update({
        name: householdData.head || householdData.name,
        address: householdData.address,
        members: householdData.members || []
      })
      .eq('id', id)
      .select()
      .single()
    
    return handleResponse(data, error)
  } catch (error) {
    console.error("Error updating household:", error)
    throw error
  }
}

export const deleteHousehold = async (id) => {
  try {
    const { error } = await supabase
      .from('households')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error("Error deleting household:", error)
    throw error
  }
}

// ============ USERS (Staff/Admin) ============

export const getUsers = async () => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('id', { ascending: false })
    
    return handleResponse(data, error) || []
  } catch (error) {
    console.error("Error getting users:", error)
    return []
  }
}

export const getUserById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .maybeSingle()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error getting user:", error)
    return null
  }
}

export const getUserByEmail = async (email) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error getting user by email:", error)
    return null
  }
}

// Get staff by user ID
export const getStaffByUserId = async (userId) => {
  try {
    if (!userId) return null
    
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .eq('role', 'staff')
      .maybeSingle()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error getting staff by user ID:", error)
    return null
  }
}

export const getStaff = async () => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'staff')
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error getting staff:", error)
    return []
  }
}

export const addStaff = async (staffData) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .insert([{
        full_name: staffData.full_name || staffData.name,
        email: staffData.email,
        role: staffData.role || 'staff',
        status: staffData.status || 'Active',
        phone: staffData.phone,
        hired: staffData.hired,
        created_at: new Date().toISOString()
      }])
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error adding staff:", error)
    throw error
  }
}

export const updateStaff = async (id, staffData) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .update({
        full_name: staffData.full_name || staffData.name,
        email: staffData.email,
        role: staffData.role,
        status: staffData.status,
        phone: staffData.phone,
        hired: staffData.hired
      })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error updating staff:", error)
    throw error
  }
}

export const deleteStaff = async (id) => {
  try {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error("Error deleting staff:", error)
    throw error
  }
}

// ============ REPORTS ============

export const getReports = async () => {
  try {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .order('timestamp', { ascending: false })
    
    return handleResponse(data, error) || []
  } catch (error) {
    console.error("Error getting reports:", error)
    return []
  }
}

export const addReport = async (reportData) => {
  try {
    const { data, error } = await supabase
      .from('reports')
      .insert([{
        reporter_id: reportData.reporter_id,
        details: reportData.details,
        timestamp: Date.now()
      }])
      .select()
      .single()
    
    return handleResponse(data, error)
  } catch (error) {
    console.error("Error adding report:", error)
    throw error
  }
}

// ============ FILE UPLOAD (Supabase Storage) ============

// UPLOAD PROFILE PICTURE - For resident profiles
export const uploadProfilePicture = async (file, userId) => {
  try {
    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}_${Date.now()}.${fileExt}`
    const filePath = fileName
    
    console.log("Uploading to profiles bucket:", filePath)
    
    const { data, error } = await supabase.storage
      .from('profiles')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })
    
    if (error) {
      console.error("Upload error details:", error)
      throw error
    }
    
    const { data: urlData } = supabase.storage
      .from('profiles')
      .getPublicUrl(data.path)
    
    console.log("Upload successful:", urlData.publicUrl)
    
    return {
      path: data.path,
      url: urlData.publicUrl
    }
  } catch (error) {
    console.error("Error uploading profile picture:", error)
    throw error
  }
}

// UPLOAD ANNOUNCEMENT IMAGE
export const uploadAnnouncementImage = async (file) => {
  try {
    const fileExt = file.name.split('.').pop()
    const fileName = `announcement_${Date.now()}.${fileExt}`
    const filePath = fileName
    
    const { data, error } = await supabase.storage
      .from('announcements')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })
    
    if (error) throw error
    
    const { data: urlData } = supabase.storage
      .from('announcements')
      .getPublicUrl(data.path)
    
    return {
      path: data.path,
      url: urlData.publicUrl
    }
  } catch (error) {
    console.error("Error uploading announcement image:", error)
    throw error
  }
}

// UPLOAD DOCUMENT - For requests and other documents
export const uploadDocument = async (file, path) => {
  try {
    const { data, error } = await supabase.storage
      .from('documents')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      })
    
    if (error) throw error
    
    const { data: urlData } = supabase.storage
      .from('documents')
      .getPublicUrl(data.path)
    
    return {
      path: data.path,
      url: urlData.publicUrl,
      name: file.name,
      size: file.size,
      type: file.type
    }
  } catch (error) {
    console.error("Error uploading document:", error)
    throw error
  }
}

// Generic upload function (backward compatibility)
export const uploadFile = async (file, path, bucket = 'documents') => {
  try {
    const cleanPath = path.replace(`${bucket}/`, '')
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(cleanPath, file, {
        cacheControl: '3600',
        upsert: false
      })
    
    if (error) throw error
    
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path)
    
    return {
      path: data.path,
      url: urlData.publicUrl,
      name: file.name,
      size: file.size,
      type: file.type
    }
  } catch (error) {
    console.error("Error uploading file:", error)
    throw error
  }
}

export const getFileUrl = (path, bucket = 'documents') => {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path)
  
  return data.publicUrl
}

export const deleteFile = async (path, bucket = 'documents') => {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path])
    
    if (error) throw error
    return true
  } catch (error) {
    console.error("Error deleting file:", error)
    throw error
  }
}

// ============ NOTIFICATIONS ============

// Get notifications for a specific user (resident or staff)
export const getNotifications = async (userId) => {
  try {
    if (!userId || typeof userId !== 'string') {
      return []
    }
    
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error getting notifications:", error)
    return []
  }
}

// Get notifications for admin (all notifications or those with null user_id)
export const getAdminNotifications = async (limit = 10) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .is('user_id', null)
      .order('created_at', { ascending: false })
      .limit(limit)
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error fetching admin notifications:", error)
    return []
  }
}

// Get notifications for staff
export const getStaffNotifications = async (staffId, limit = 10) => {
  try {
    if (!staffId || typeof staffId !== 'string') {
      return []
    }
    
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', staffId)
      .order('created_at', { ascending: false })
      .limit(limit)
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error fetching staff notifications:", error)
    return []
  }
}

// Get unread count for a user
export const getUnreadNotificationsCount = async (userId) => {
  try {
    if (!userId || typeof userId !== 'string') return 0
    
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .eq('read', false)
    
    if (error) throw error
    return data?.length || 0
  } catch (error) {
    console.error("Error getting unread count:", error)
    return 0
  }
}

// Add a new notification
export const addNotification = async (notificationData) => {
  try {
    if (!notificationData.title || !notificationData.message) {
      console.error("Missing required fields for notification")
      return null
    }
    
    const notification = {
      user_id: notificationData.user_id || notificationData.resident_id || null,
      title: notificationData.title,
      message: notificationData.message,
      type: notificationData.type || 'general',
      link: notificationData.link || null,
      icon: notificationData.icon || null,
      read: false,
      created_at: new Date().toISOString()
    }
    
    const { data, error } = await supabase
      .from('notifications')
      .insert([notification])
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error adding notification:", error)
    return null
  }
}

// Mark a notification as read
export const markNotificationAsRead = async (id) => {
  try {
    if (!id || typeof id !== 'string') {
      console.error("Invalid notification ID")
      return null
    }
    
    const { data, error } = await supabase
      .from('notifications')
      .update({ 
        read: true,
        read_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error marking notification as read:", error)
    throw error
  }
}

// Mark all notifications as read for a user
export const markAllNotificationsAsRead = async (userId) => {
  try {
    if (!userId || typeof userId !== 'string') {
      console.error("Invalid user ID")
      return false
    }
    
    const { error } = await supabase
      .from('notifications')
      .update({ 
        read: true,
        read_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .eq('read', false)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error("Error marking all as read:", error)
    return false
  }
}

// Delete a notification
export const deleteNotification = async (id) => {
  try {
    if (!id || typeof id !== 'string') {
      console.error("Invalid notification ID")
      return false
    }
    
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error("Error deleting notification:", error)
    return false
  }
}

// ============ ACTIVITY LOGS ============

export const addActivityLog = async (logData) => {
  try {
    const { data, error } = await supabase
      .from('activity_logs')
      .insert([{
        action: logData.action,
        description: logData.description,
        staff: logData.staff,
        staff_id: logData.staff_id || logData.staffId,
        type: logData.type,
        timestamp: new Date().toISOString()
      }])
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error adding activity log:", error)
    return null
  }
}

export const getActivityLogs = async (limitCount = 50) => {
  try {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(limitCount)
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error getting activity logs:", error)
    return []
  }
}

export const getActivityLogsByStaff = async (staffId, limitCount = 20) => {
  try {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('staff_id', staffId)
      .order('timestamp', { ascending: false })
      .limit(limitCount)
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error getting staff activity logs:", error)
    return []
  }
}

// ============ BLOTTERS ============

export const getBlotters = async () => {
  try {
    const { data, error } = await supabase
      .from('blotters')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error getting blotters:", error)
    return []
  }
}

export const getBlotterById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('blotters')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error getting blotter:", error)
    return null
  }
}

export const getBlottersByResident = async (residentId) => {
  try {
    if (!residentId) return []
    
    const { data, error } = await supabase
      .from('blotters')
      .select('*')
      .eq('complainant_id', residentId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error getting blotters by resident:", error)
    return []
  }
}

export const addBlotter = async (blotterData) => {
  try {
    const year = new Date().getFullYear()
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    const blotterNumber = `BLT-${year}-${random}`
    
    const { data, error } = await supabase
      .from('blotters')
      .insert([{
        blotter_number: blotterNumber,
        complainant_id: blotterData.complainant_id,
        complainant_name: blotterData.complainant_name,
        respondent: blotterData.respondent,
        incident_date: blotterData.incident_date,
        incident_location: blotterData.incident_location,
        complaint: blotterData.complaint,
        witnesses: blotterData.witnesses,
        priority: blotterData.priority || 'medium',
        status: blotterData.status || 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error adding blotter:", error)
    throw error
  }
}

export const updateBlotter = async (id, blotterData) => {
  try {
    const { data, error } = await supabase
      .from('blotters')
      .update({
        ...blotterData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error updating blotter:", error)
    throw error
  }
}

export const updateBlotterStatus = async (id, status, handledBy = null) => {
  try {
    const updateData = { status }
    
    if (handledBy) updateData.handled_by = handledBy
    if (status === 'resolved' || status === 'dismissed') {
      updateData.resolved_at = new Date().toISOString()
    }
    if (status === 'scheduled') {
      updateData.scheduled_at = new Date().toISOString()
    }
    
    const { data, error } = await supabase
      .from('blotters')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error updating blotter status:", error)
    throw error
  }
}

export const deleteBlotter = async (id) => {
  try {
    const { error } = await supabase
      .from('blotters')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error("Error deleting blotter:", error)
    throw error
  }
}

// ============ SERVICES ============

export const getServices = async () => {
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error getting services:", error)
    return []
  }
}

export const getServiceById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error getting service:", error)
    return null
  }
}

export const addService = async (serviceData) => {
  try {
    const { data, error } = await supabase
      .from('services')
      .insert([{
        name: serviceData.name,
        description: serviceData.description,
        category: serviceData.category,
        schedule: serviceData.schedule,
        contact_info: serviceData.contact_info,
        icon: serviceData.icon || '❤️',
        status: serviceData.status || 'Active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error adding service:", error)
    throw error
  }
}

export const updateService = async (id, serviceData) => {
  try {
    const { data, error } = await supabase
      .from('services')
      .update({
        ...serviceData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  } catch (error) {
    console.error("Error updating service:", error)
    throw error
  }
}

export const deleteService = async (id) => {
  try {
    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  } catch (error) {
    console.error("Error deleting service:", error)
    throw error
  }
}