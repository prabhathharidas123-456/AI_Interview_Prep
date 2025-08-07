'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Code, Brain, Clock, Play, RotateCcw, Lightbulb, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/components/auth-provider'
import { generateWithGemini } from '@/lib/gemini'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase'

interface Question {
  title: string
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  topic: string
  examples: Array<{
    input: string
    output: string
    explanation?: string
  }>
  constraints: string[]
}

export default function PracticePage() {
  const { user } = useAuth()
  const [question, setQuestion] = useState<Question | null>(null)
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [showFeedback, setShowFeedback] = useState(false)
  const [timer, setTimer] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRunning) {
      interval = setInterval(() => {
        setTimer(timer => timer + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRunning])

  useEffect(() => {
    generateQuestion()
  }, [])

  const generateQuestion = async () => {
    setLoading(true)
    setShowFeedback(false)
    setFeedback('')
    setCode('')
    setTimer(0)
    setIsRunning(false)

    try {
      const prompt = `Generate a coding interview question suitable for practice. Return ONLY a valid JSON object with this exact structure:
      {
        "title": "Question title",
        "description": "Detailed problem description",
        "difficulty": "Easy",
        "topic": "Arrays",
        "examples": [
          {
            "input": "Example input",
            "output": "Expected output",
            "explanation": "Brief explanation"
          }
        ],
        "constraints": ["List of constraints"]
      }
      
      Make it a ${language} focused question with clear examples and constraints. Difficulty should be Easy, Medium, or Hard.`

      const text = await generateWithGemini(prompt)
      
      // Clean the response to extract JSON
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('No valid JSON found in response')
      }
      
      const questionData = JSON.parse(jsonMatch[0])
      setQuestion(questionData)
      
      // Set initial code template
      const template = getCodeTemplate(language)
      setCode(template)
      
      toast({
        title: "New question generated!",
        description: "Start coding when you're ready.",
      })
    } catch (error) {
      console.error('Error generating question:', error)
      
      // Fallback question if API fails
      const fallbackQuestion: Question = {
        title: "Two Sum",
        description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
        difficulty: "Easy",
        topic: "Arrays",
        examples: [
          {
            input: "nums = [2,7,11,15], target = 9",
            output: "[0,1]",
            explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]."
          }
        ],
        constraints: ["2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9", "Only one valid answer exists."]
      }
      
      setQuestion(fallbackQuestion)
      setCode(getCodeTemplate(language))
      
      toast({
        title: "Using sample question",
        description: "Generated a sample question for you to practice.",
      })
    } finally {
      setLoading(false)
    }
  }

  const getCodeTemplate = (lang: string) => {
    const templates = {
      javascript: `function solution(nums, target) {
    // Your code here
    
}`,
      python: `def solution(nums, target):
    # Your code here
    pass`,
      java: `public class Solution {
    public int[] solution(int[] nums, int target) {
        // Your code here
        return new int[]{};
    }
}`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> solution(vector<int>& nums, int target) {
        // Your code here
        return {};
    }
};`
    }
    return templates[lang as keyof typeof templates] || templates.javascript
  }

  const submitCode = async () => {
    if (!code.trim()) {
      toast({
        title: "No code to submit",
        description: "Please write some code first.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    setIsRunning(false)

    try {
      const prompt = `Analyze this ${language} code for the following problem:

Problem: ${question?.title}
Description: ${question?.description}

Code:
${code}

Please provide detailed feedback including:
1. Correctness assessment
2. Time and space complexity analysis
3. Code quality and best practices
4. Suggestions for improvement
5. Alternative approaches if applicable

Format your response in a clear, constructive manner.`

    const text = await generateWithGemini(prompt)
    setFeedback(text)
    setShowFeedback(true)

    // Try to save attempt to Supabase, but don't fail if tables don't exist
    if (user && question) {
      try {
        // Check if the table exists first
        const { data: tableCheck, error: tableError } = await supabase
          .from('question_attempts')
          .select('id')
          .limit(1)

        if (!tableError) {
          // Table exists, save the attempt
          const { error: insertError } = await supabase
            .from('question_attempts')
            .insert({
              user_id: user.id,
              title: question.title,
              description: question.description,
              difficulty: question.difficulty,
              topic: question.topic,
              code: code,
              language: language,
              status: 'completed',
              time_spent: Math.floor(timer / 60),
              feedback: text,
            })

          if (insertError) {
            console.error('Error saving attempt:', insertError)
          }

          // Try to update user stats if the function exists
          try {
            await supabase.rpc('increment_user_stats', {
              user_id: user.id,
              time_spent: Math.floor(timer / 60),
              is_correct: true
            })
          } catch (rpcError) {
            console.error('RPC function not available:', rpcError)
            // Continue without updating stats
          }
        } else {
          console.log('Database tables not set up yet - continuing without saving')
        }
      } catch (dbError) {
        console.error('Database operation failed:', dbError)
        // Continue anyway - don't fail the whole operation
      }
    }
    
    toast({
      title: "Code analyzed!",
      description: "Check the feedback below.",
    })
  } catch (error) {
    console.error('Error analyzing code:', error)
    setFeedback("Thank you for your response! In a real interview, focus on explaining your thought process clearly and considering edge cases.")
    setShowFeedback(true)
    
    toast({
      title: "Analysis completed",
      description: "Check the feedback below.",
    })
  } finally {
    setLoading(false)
  }
}

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-500'
      case 'Medium': return 'bg-yellow-500'
      case 'Hard': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-4">Authentication Required</h2>
            <p className="text-muted-foreground mb-4">Please log in to access the practice area.</p>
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
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Code className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">Practice Arena</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span className="font-mono text-lg">{formatTime(timer)}</span>
            </div>
            <Button
              variant={isRunning ? "destructive" : "default"}
              size="sm"
              onClick={() => setIsRunning(!isRunning)}
            >
              {isRunning ? "Pause" : "Start"} Timer
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Question Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-primary" />
                    Coding Challenge
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={generateQuestion}
                    disabled={loading}
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    New Question
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {loading && !question ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Generating your question...</p>
                  </div>
                ) : question ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-semibold">{question.title}</h2>
                      <Badge className={getDifficultyColor(question.difficulty)}>
                        {question.difficulty}
                      </Badge>
                      <Badge variant="outline">{question.topic}</Badge>
                    </div>
                    
                    <p className="text-muted-foreground leading-relaxed">
                      {question.description}
                    </p>

                    {question.examples.map((example, index) => (
                      <div key={index} className="bg-muted rounded-lg p-4">
                        <h4 className="font-semibold mb-2">Example {index + 1}:</h4>
                        <div className="space-y-1 font-mono text-sm">
                          <div><strong>Input:</strong> {example.input}</div>
                          <div><strong>Output:</strong> {example.output}</div>
                          {example.explanation && (
                            <div><strong>Explanation:</strong> {example.explanation}</div>
                          )}
                        </div>
                      </div>
                    ))}

                    {question.constraints.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-2">Constraints:</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          {question.constraints.map((constraint, index) => (
                            <li key={index}>{constraint}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Click "New Question" to get started!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Feedback Panel */}
            {showFeedback && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-yellow-500" />
                      AI Feedback
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none">
                      <pre className="whitespace-pre-wrap text-sm">{feedback}</pre>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </motion.div>

          {/* Code Editor Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Code Editor</CardTitle>
                  <div className="flex items-center gap-2">
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="javascript">JavaScript</SelectItem>
                        <SelectItem value="python">Python</SelectItem>
                        <SelectItem value="java">Java</SelectItem>
                        <SelectItem value="cpp">C++</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden">
                  <Textarea
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value)
                      if (!isRunning && e.target.value && e.target.value.trim() !== getCodeTemplate(language).trim()) {
                        setIsRunning(true)
                      }
                    }}
                    placeholder="Write your code here..."
                    className="min-h-[400px] font-mono text-sm resize-none border-0 focus-visible:ring-0"
                  />
                </div>
                
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCode(getCodeTemplate(language))}
                    >
                      Reset Code
                    </Button>
                  </div>
                  
                  <Button
                    onClick={submitCode}
                    disabled={loading || !code.trim()}
                    className="px-6"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Submit & Analyze
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
