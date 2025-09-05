import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// User management functions
export const authService = {
  // Sign up new user
  async signUp(email, password, userData = {}) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    })
    return { data, error }
  },

  // Sign in user
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    return { data, error }
  },

  // Sign out user
  async signOut() {
    const { error } = await supabase.auth.signOut()
    return { error }
  },

  // Get current user
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser()
    return { user, error }
  },

  // Update user profile
  async updateProfile(userId, updates) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('user_id', userId)
      .select()
    return { data, error }
  }
}

// Database service functions
export const dbService = {
  // User operations
  async createUser(userData) {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
    return { data, error }
  },

  async getUser(userId) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('user_id', userId)
      .single()
    return { data, error }
  },

  // State legal info operations
  async getStateLegalInfo(stateAbbreviation) {
    const { data, error } = await supabase
      .from('state_legal_info')
      .select('*')
      .eq('state_abbreviation', stateAbbreviation)
      .single()
    return { data, error }
  },

  async getAllStatesLegalInfo() {
    const { data, error } = await supabase
      .from('state_legal_info')
      .select('*')
      .order('state_abbreviation')
    return { data, error }
  },

  // Location history operations
  async saveLocationHistory(locationData) {
    const { data, error } = await supabase
      .from('user_location_history')
      .insert([locationData])
      .select()
    return { data, error }
  },

  async getUserLocationHistory(userId, limit = 10) {
    const { data, error } = await supabase
      .from('user_location_history')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: false })
      .limit(limit)
    return { data, error }
  },

  // Recording operations
  async saveRecording(recordingData) {
    const { data, error } = await supabase
      .from('recordings')
      .insert([recordingData])
      .select()
    return { data, error }
  },

  async getUserRecordings(userId) {
    const { data, error } = await supabase
      .from('recordings')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: false })
    return { data, error }
  },

  async deleteRecording(recordingId) {
    const { data, error } = await supabase
      .from('recordings')
      .delete()
      .eq('recording_id', recordingId)
    return { data, error }
  },

  // Alert log operations
  async saveAlertLog(alertData) {
    const { data, error } = await supabase
      .from('alert_logs')
      .insert([alertData])
      .select()
    return { data, error }
  },

  async getUserAlertLogs(userId) {
    const { data, error } = await supabase
      .from('alert_logs')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: false })
    return { data, error }
  }
}

// Real-time subscriptions
export const realtimeService = {
  // Subscribe to user's recordings
  subscribeToUserRecordings(userId, callback) {
    return supabase
      .channel('user-recordings')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'recordings',
          filter: `user_id=eq.${userId}`
        },
        callback
      )
      .subscribe()
  },

  // Subscribe to alert logs
  subscribeToUserAlerts(userId, callback) {
    return supabase
      .channel('user-alerts')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'alert_logs',
          filter: `user_id=eq.${userId}`
        },
        callback
      )
      .subscribe()
  }
}
