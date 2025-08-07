'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Brain, Clock, ArrowLeft, Play, RotateCcw, FileText } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/components/auth-provider'
import { generateWithGemini } from '@/lib/gemini'
import { useToast } from '@/hooks/use-toast'
import { Input } from '@/components/ui/input'

interface InterviewQuestion {
  type: 'technical' | 'behavioral'
  question: string
  followUp?: string[]
  hints?: string[]
}

export default function InterviewPage() {
  const { user } = useAuth()
  const [isActive, setIsActive] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [timer, setTimer] = useState(0)
  const [response, setResponse] = useState('')
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const [remarks, setRemarks] = useState('')
  const [interviewNotes, setInterviewNotes] = useState<string[]>([])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isActive && timer >= 0) {
      interval = setInterval(() => {
        setTimer(timer => timer + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isActive, timer])

  const addRemark = () => {
    if (remarks.trim()) {
      const timestamp = formatTime(timer)
      const newRemark = `[${timestamp}] ${remarks.trim()}`
      setInterviewNotes(prev => [...prev, newRemark])
      setRemarks('')
      toast({
        title: "Remark added",
        description: "Your note has been recorded.",
      })
    }
  }

  const clearRemarks = () => {
    setInterviewNotes([])
    toast({
      title: "Remarks cleared",
      description: "All notes have been removed.",
    })
  }

  const startInterview = async () => {
    setLoading(true)
    try {
      const prompt = `Generate a technical coding interview question for a mock interview. Return ONLY a valid JSON object with this structure:
      {
        "type": "technical",
        "question": "The main interview question about coding/algorithms",
        "followUp": ["Follow-up question 1", "Follow-up question 2"],
        "hints": ["Helpful hint 1", "Helpful hint 2"]
      }`

      const text = await generateWithGemini(prompt)
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      
      if (jsonMatch) {
        const questionData = JSON.parse(jsonMatch[0])
        setCurrentQuestion(questionData)
      } else {
        // Fallback question
        setCurrentQuestion({
          type: "technical",
          question: "How would you implement a function to find the two numbers in an array that add up to a target sum?",
          followUp: ["What if the array is sorted?", "How would you handle duplicate numbers?"],
          hints: ["Consider using a hash map", "Think about the time complexity"]
        })
      }
      
      setIsActive(true)
      setTimer(0)
      
      toast({
        title: "Interview started!",
        description: "Take your time and think through the problem.",
      })
    } catch (error) {
      console.error('Error starting interview:', error)
      // Use fallback question
      setCurrentQuestion({
        type: "technical",
        question: "How would you implement a function to find the two numbers in an array that add up to a target sum?",
        followUp: ["What if the array is sorted?", "How would you handle duplicate numbers?"],
        hints: ["Consider using a hash map", "Think about the time complexity"]
      })
      setIsActive(true)
      
      toast({
        title: "Interview started!",
        description: "Using a sample question for practice.",
      })
    } finally {
      setLoading(false)
    }
  }

  const submitResponse = async () => {
    if (!response.trim()) {
      toast({
        title: "No response provided",
        description: "Please provide your answer first.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const prompt = `Evaluate this interview response:

Question: ${currentQuestion?.question}
Response: ${response}

Provide constructive feedback on:
1. Technical accuracy
2. Communication clarity
3. Problem-solving approach
4. Areas for improvement
5. Overall assessment

Be encouraging but honest in your feedback.`

      const feedbackText = await generateWithGemini(prompt)
      setFeedback(feedbackText)
      
      toast({
        title: "Response evaluated!",
        description: "Check your feedback below.",
      })
    } catch (error) {
      console.error('Error evaluating response:', error)
      setFeedback("Thank you for your response! In a real interview, focus on explaining your thought process clearly and considering edge cases.")
      
      toast({
        title: "Response recorded!",
        description: "Check your feedback below.",
      })
    } finally {
      setLoading(false)
    }
  }

  const endInterview = () => {
    setIsActive(false)
    setCurrentQuestion(null)
    setQuestionIndex(0)
    setTimer(0)
    setResponse('')
    setFeedback('')
    setRemarks('')
    setInterviewNotes([])
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-4">Authentication Required</h2>
            <p className="text-muted-foreground mb-4">Please log in to access mock interviews.</p>
            <Link href="/auth/login">
              <Button>Login</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Navigation */}
      <nav className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">Mock Interview</span>
            </div>
          </div>
          
          {isActive && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Clock className={`w-4 h-4 ${isActive ? 'text-green-500' : ''}`} />
                <span className={`font-mono text-lg ${isActive ? 'text-green-500 font-bold' : ''}`}>
                  {formatTime(timer)}
                </span>
                {isActive && <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>}
              </div>
              <Button variant="destructive" size="sm" onClick={endInterview}>
                End Interview
              </Button>
            </div>
          )}
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {!isActive ? (
          /* Interview Setup */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto text-center"
          >
            <div className="mb-8">
              <h1 className="text-4xl font-bold mb-4">AI Mock Interview</h1>
              <p className="text-xl text-muted-foreground">
                Practice with AI-powered interview simulation
              </p>
            </div>

            <Card className="mb-8">
              <CardHeader>
                <CardTitle>What to Expect</CardTitle>
                <CardDescription>
                  Your mock interview will include technical questions
                </CardDescription>
              </CardHeader>
              <CardContent className="text-left">
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-xs font-semibold text-primary">1</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">Technical Questions</h3>
                      <p className="text-sm text-muted-foreground">
                        Coding problems and algorithmic thinking questions
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-xs font-semibold text-primary">2</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">Think Out Loud</h3>
                      <p className="text-sm text-muted-foreground">
                        Explain your thought process and approach
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-xs font-semibold text-primary">3</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">Get Feedback</h3>
                      <p className="text-sm text-muted-foreground">
                        Receive AI-powered feedback on your responses
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              size="lg"
              onClick={startInterview}
              disabled={loading}
              className="px-8 py-6 text-lg"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Preparing Interview...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 mr-2" />
                  Start Mock Interview
                </>
              )}
            </Button>
          </motion.div>
        ) : (
          /* Active Interview */
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Question Panel */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="w-5 h-5 text-green-500" />
                      Interview Question
                    </CardTitle>
                    <Badge variant={currentQuestion?.type === 'technical' ? 'default' : 'secondary'}>
                      {currentQuestion?.type}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {currentQuestion && (
                    <div className="space-y-4">
                      <p className="text-lg leading-relaxed">
                        {currentQuestion.question}
                      </p>
                      
                      {currentQuestion.hints && currentQuestion.hints.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Hints:</h4>
                          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                            {currentQuestion.hints.map((hint, index) => (
                              <li key={index}>{hint}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Response Area */}
              <Card>
                <CardHeader>
                  <CardTitle>Your Response</CardTitle>
                  <CardDescription>
                    Explain your approach and solution
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Textarea
                      value={response}
                      onChange={(e) => setResponse(e.target.value)}
                      placeholder="Type your response here... Explain your thinking process, approach, and solution."
                      className="min-h-[200px]"
                    />
                    
                    <div className="flex items-center justify-center">
                      <Button
                        onClick={submitResponse}
                        disabled={loading || !response.trim()}
                        size="lg"
                      >
                        {loading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Evaluating...
                          </>
                        ) : (
                          <>
                            Submit Response
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Remarks Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-500" />
                    Interview Remarks & Notes
                  </CardTitle>
                  <CardDescription>
                    Add timestamped notes during the interview
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Add a remark or note..."
                        onKeyPress={(e) => e.key === 'Enter' && addRemark()}
                        className="flex-1"
                      />
                      <Button onClick={addRemark} disabled={!remarks.trim()}>
                        Add Note
                      </Button>
                    </div>
                    
                    {interviewNotes.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-sm">Interview Notes:</h4>
                          <Button variant="outline" size="sm" onClick={clearRemarks}>
                            Clear All
                          </Button>
                        </div>
                        <div className="bg-muted rounded-lg p-3 max-h-40 overflow-y-auto">
                          {interviewNotes.map((note, index) => (
                            <div key={index} className="text-sm py-1 border-b border-border last:border-b-0">
                              {note}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Feedback Panel */}
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card>
                    <CardHeader>
                      <CardTitle>Interview Feedback</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="prose prose-sm max-w-none">
                        <pre className="whitespace-pre-wrap text-sm">{feedback}</pre>
                      </div>
                      <div className="mt-4 flex gap-2">
                        <Button onClick={endInterview}>
                          End Interview
                        </Button>
                        <Button variant="outline" onClick={() => {
                          setResponse('')
                          setFeedback('')
                          startInterview()
                        }}>
                          <RotateCcw className="w-4 h-4 mr-2" />
                          New Question
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}
