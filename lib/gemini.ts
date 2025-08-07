// Simple Gemini API integration without external dependencies
export async function generateWithGemini(prompt: string) {
  const API_KEY = "AIzaSyB8NTWkg9iqD-5MwYuLEgTqNhUZp5OB0So"
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data.candidates[0].content.parts[0].text
  } catch (error) {
    console.error('Gemini API error:', error)
    throw new Error('Failed to generate content with Gemini')
  }
}
