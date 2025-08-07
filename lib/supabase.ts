import { createClient } from '@supabase/supabase-js'

// Ensure environment variables are available at build time
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})

// Database types
export interface UserProfile {
  id: string
  email: string
  name: string
  skill_level: string
  preferred_language: string
  questions_attempted: number
  questions_correct: number
  current_streak: number
  longest_streak: number
  total_time_spent: number
  created_at: string
  updated_at: string
}

export interface QuestionAttempt {
  id: string
  user_id: string
  title: string
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  topic: string
  code: string
  language: string
  status: 'correct' | 'incorrect' | 'partial'
  time_spent: number
  feedback: string
  bookmarked: boolean
  created_at: string
}
