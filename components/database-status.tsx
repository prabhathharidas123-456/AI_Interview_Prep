'use client'

import { useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Database, AlertTriangle, CheckCircle, ExternalLink } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface DatabaseStatus {
  userProfiles: boolean
  questionAttempts: boolean
  rpcFunctions: boolean
}

export function DatabaseStatus() {
  const [status, setStatus] = useState<DatabaseStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkDatabaseStatus()
  }, [])

  const checkDatabaseStatus = async () => {
    const newStatus: DatabaseStatus = {
      userProfiles: false,
      questionAttempts: false,
      rpcFunctions: false
    }

    try {
      // Check user_profiles table
      const { error: profileError } = await supabase
        .from('user_profiles')
        .select('id')
        .limit(1)
      
      newStatus.userProfiles = !profileError

      // Check question_attempts table
      const { error: attemptsError } = await supabase
        .from('question_attempts')
        .select('id')
        .limit(1)
      
      newStatus.questionAttempts = !attemptsError

      // Check RPC function
      try {
        await supabase.rpc('increment_user_stats', {
          user_id: 'test',
          time_spent: 0,
          is_correct: false
        })
        newStatus.rpcFunctions = true
      } catch (rpcError) {
        newStatus.rpcFunctions = false
      }

    } catch (error) {
      console.error('Error checking database status:', error)
    }

    setStatus(newStatus)
    setLoading(false)
  }

  if (loading) {
    return (
      <Alert>
        <Database className="h-4 w-4 animate-spin" />
        <AlertDescription>
          Checking database status...
        </AlertDescription>
      </Alert>
    )
  }

  if (!status) return null

  const allTablesReady = status.userProfiles && status.questionAttempts && status.rpcFunctions

  if (allTablesReady) {
    return (
      <Alert>
        <CheckCircle className="h-4 w-4" />
        <AlertDescription>
          Database is fully configured and ready!
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
          <AlertTriangle className="h-5 w-5" />
          Database Setup Required
        </CardTitle>
        <CardDescription>
          Some database tables are missing. The app will work with limited functionality.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {status.userProfiles ? (
              <CheckCircle className="h-4 w-4 text-green-500" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            )}
            <span className="text-sm">User Profiles Table</span>
          </div>
          
          <div className="flex items-center gap-2">
            {status.questionAttempts ? (
              <CheckCircle className="h-4 w-4 text-green-500" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            )}
            <span className="text-sm">Question Attempts Table</span>
          </div>
          
          <div className="flex items-center gap-2">
            {status.rpcFunctions ? (
              <CheckCircle className="h-4 w-4 text-green-500" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            )}
            <span className="text-sm">Database Functions</span>
          </div>
        </div>

        <Alert>
          <AlertDescription>
            <strong>Current Status:</strong> The app will work but won't save practice attempts or track progress. 
            Run the SQL scripts in your Supabase dashboard to enable full functionality.
          </AlertDescription>
        </Alert>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={checkDatabaseStatus}>
            Recheck Status
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a 
              href="https://supabase.com/dashboard" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1"
            >
              Open Supabase Dashboard
              <ExternalLink className="h-3 w-3" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
