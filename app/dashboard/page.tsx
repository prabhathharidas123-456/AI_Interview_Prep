'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Code, Brain, Target, Clock, Trophy, TrendingUp, Play, BookOpen, LogOut } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/components/auth-provider'
import { useRouter } from 'next/navigation'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase'
import { DatabaseStatus } from '@/components/database-status'

interface UserStats {
  questions_attempted: number
  questions_correct: number
  current_streak: number
  longest_streak: number
  total_time_spent: number
  skill_level: string
  preferred_language: string
  name: string
}

export default function DashboardPage() {
  const { user, signOut, loading: authLoading } = useAuth()
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    } else if (user) {
      fetchUserStats()
    }
  }, [user, authLoading, router])

  const fetchUserStats = async () => {
    if (!user) return
    
    try {
      // Check if user_profiles table exists
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) {
        console.log('User profile not found or table missing:', error.message)
        // Create default profile from user metadata
        const defaultStats: UserStats = {
          questions_attempted: 0,
          questions_correct: 0,
          current_streak: 0,
          longest_streak: 0,
          total_time_spent: 0,
          skill_level: user.user_metadata?.skill_level || 'beginner',
          preferred_language: user.user_metadata?.preferred_language || 'javascript',
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        }
        setUserStats(defaultStats)
      } else {
        setUserStats(data)
      }
    } catch (error) {
      console.error('Error with user profile:', error)
      // Fallback to default stats
      const defaultStats: UserStats = {
        questions_attempted: 0,
        questions_correct: 0,
        current_streak: 0,
        longest_streak: 0,
        total_time_spent: 0,
        skill_level: user.user_metadata?.skill_level || 'beginner',
        preferred_language: user.user_metadata?.preferred_language || 'javascript',
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
      }
      setUserStats(defaultStats)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await signOut()
      toast({
        title: "Logged out",
        description: "See you next time!",
      })
      router.push('/')
    } catch (error) {
      console.error('Error logging out:', error)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  const accuracyRate = userStats?.questions_attempted ? 
    Math.round((userStats.questions_correct / userStats.questions_attempted) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Navigation */}
      <nav className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Code className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">CodePrep AI</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground">
              Welcome back, {userStats?.name || user.email}!
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {userStats?.name || 'User'}! 👋
          </h1>
          <p className="text-xl text-muted-foreground">
            Ready to level up your coding skills today?
          </p>
        </motion.div>

        {/* Database Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-8"
        >
          <DatabaseStatus />
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid md:grid-cols-3 gap-4 mb-8"
        >
          <Link href="/practice">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                  <Play className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Start Practice</h3>
                <p className="text-sm text-muted-foreground">
                  Get AI-generated questions
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/interview">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-green-500/20 transition-colors">
                  <Brain className="w-6 h-6 text-green-500" />
                </div>
                <h3 className="font-semibold mb-2">Mock Interview</h3>
                <p className="text-sm text-muted-foreground">
                  AI-powered interview simulation
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/library">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-500/20 transition-colors">
                  <BookOpen className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="font-semibold mb-2">Question Library</h3>
                <p className="text-sm text-muted-foreground">
                  Review past attempts
                </p>
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Questions Solved</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userStats?.questions_attempted || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {userStats?.questions_correct || 0} correct
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Accuracy Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{accuracyRate}%</div>
                <Progress value={accuracyRate} className="mt-2" />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userStats?.current_streak || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Best: {userStats?.longest_streak || 0} days
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Time Spent</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round((userStats?.total_time_spent || 0) / 60)}h
                </div>
                <p className="text-xs text-muted-foreground">
                  Total practice time
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Daily Challenge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-8"
        >
          <Card className="bg-gradient-to-r from-primary/10 to-purple-600/10 border-primary/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-primary" />
                    Daily Challenge
                  </CardTitle>
                  <CardDescription>
                    Complete today's challenge to maintain your streak!
                  </CardDescription>
                </div>
                <Badge variant="secondary">
                  {userStats?.skill_level || 'Beginner'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold mb-1">Two Sum Problem</h3>
                  <p className="text-sm text-muted-foreground">
                    Array manipulation • {userStats?.preferred_language || 'JavaScript'}
                  </p>
                </div>
                <Link href="/practice">
                  <Button>
                    Start Challenge
                    <Play className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                Your latest practice sessions and achievements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Welcome to CodePrep AI!</p>
                    <p className="text-xs text-muted-foreground">Start practicing to see your activity</p>
                  </div>
                  <Badge variant="secondary">New</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
