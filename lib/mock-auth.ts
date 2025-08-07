// Mock authentication system for preview environment
interface MockUser {
  id: string
  email: string
  user_metadata: {
    name: string
    skill_level: string
    preferred_language: string
  }
}

interface MockSession {
  user: MockUser
  access_token: string
}

class MockAuthService {
  private users: Map<string, { password: string; user: MockUser }> = new Map()
  private currentSession: MockSession | null = null
  private listeners: ((session: MockSession | null) => void)[] = []

  constructor() {
    // Add a demo user
    this.users.set('demo@example.com', {
      password: 'demo123',
      user: {
        id: 'demo-user-id',
        email: 'demo@example.com',
        user_metadata: {
          name: 'Demo User',
          skill_level: 'intermediate',
          preferred_language: 'javascript'
        }
      }
    })

    // Check for existing session in localStorage
    if (typeof window !== 'undefined') {
      const savedSession = localStorage.getItem('mock-session')
      if (savedSession) {
        try {
          this.currentSession = JSON.parse(savedSession)
        } catch (e) {
          localStorage.removeItem('mock-session')
        }
      }
    }
  }

  async signUp(email: string, password: string, userData: any) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    if (this.users.has(email)) {
      throw new Error('User already exists with this email')
    }

    const user: MockUser = {
      id: `user-${Date.now()}`,
      email,
      user_metadata: {
        name: userData.name,
        skill_level: userData.skillLevel,
        preferred_language: userData.preferredLanguage
      }
    }

    this.users.set(email, { password, user })

    const session: MockSession = {
      user,
      access_token: `mock-token-${Date.now()}`
    }

    this.currentSession = session
    this.saveSession(session)
    this.notifyListeners(session)

    return { data: { user, session }, error: null }
  }

  async signIn(email: string, password: string) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    const userData = this.users.get(email)
    if (!userData || userData.password !== password) {
      throw new Error('Invalid login credentials')
    }

    const session: MockSession = {
      user: userData.user,
      access_token: `mock-token-${Date.now()}`
    }

    this.currentSession = session
    this.saveSession(session)
    this.notifyListeners(session)

    return { data: { user: userData.user, session }, error: null }
  }

  async signOut() {
    this.currentSession = null
    if (typeof window !== 'undefined') {
      localStorage.removeItem('mock-session')
    }
    this.notifyListeners(null)
    return { error: null }
  }

  async getSession() {
    return { data: { session: this.currentSession }, error: null }
  }

  onAuthStateChange(callback: (event: string, session: MockSession | null) => void) {
    this.listeners.push((session) => callback(session ? 'SIGNED_IN' : 'SIGNED_OUT', session))
    
    // Call immediately with current state
    setTimeout(() => {
      callback(this.currentSession ? 'SIGNED_IN' : 'SIGNED_OUT', this.currentSession)
    }, 100)

    return {
      data: {
        subscription: {
          unsubscribe: () => {
            const index = this.listeners.indexOf(callback as any)
            if (index > -1) {
              this.listeners.splice(index, 1)
            }
          }
        }
      }
    }
  }

  private saveSession(session: MockSession) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mock-session', JSON.stringify(session))
    }
  }

  private notifyListeners(session: MockSession | null) {
    this.listeners.forEach(listener => listener(session))
  }
}

export const mockAuth = new MockAuthService()

// Mock database operations
export const mockDatabase = {
  async getUserProfile(userId: string) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    return {
      data: {
        id: userId,
        name: 'Demo User',
        email: 'demo@example.com',
        skill_level: 'intermediate',
        preferred_language: 'javascript',
        questions_attempted: 15,
        questions_correct: 12,
        current_streak: 3,
        longest_streak: 7,
        total_time_spent: 240, // minutes
      },
      error: null
    }
  },

  async createUserProfile(userId: string, profileData: any) {
    await new Promise(resolve => setTimeout(resolve, 500))
    return { data: profileData, error: null }
  },

  async getQuestionAttempts(userId: string) {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    return {
      data: [
        {
          id: '1',
          user_id: userId,
          title: 'Two Sum',
          difficulty: 'Easy',
          topic: 'Arrays',
          status: 'correct',
          time_spent: 15,
          created_at: new Date().toISOString(),
          code: 'function twoSum(nums, target) { /* solution */ }',
          feedback: 'Great solution! Consider the time complexity.'
        }
      ],
      error: null
    }
  }
}
