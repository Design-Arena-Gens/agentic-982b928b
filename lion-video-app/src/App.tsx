import { useState, useRef, useEffect } from 'react'
import { Play, Download, Volume2, Pause } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import './App.css'

function App() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [videoGenerated, setVideoGenerated] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const duration = 6
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | null>(null)
  const startTimeRef = useRef<number>(0)
  const lionImgRef = useRef<HTMLImageElement | null>(null)

  const message = "Today, Jonathan is your day. You gotta go to sleep. It's night."

  const preloadLionImage = async () => {
    const lionImg = new Image()
    
    await new Promise((resolve, reject) => {
      lionImg.onload = resolve
      lionImg.onerror = reject
      lionImg.src = '/lion.jpg'
    })
    
    lionImgRef.current = lionImg
  }

  const drawFrame = (timestamp: number) => {
    const canvas = canvasRef.current
    if (!canvas || !lionImgRef.current) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const elapsed = (timestamp - startTimeRef.current) / 1000
    setCurrentTime(elapsed)

    if (elapsed >= duration) {
      setIsPlaying(false)
      setCurrentTime(duration)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
        animationRef.current = null
      }
      return
    }

    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    const scale = 1 + Math.sin(elapsed * 2) * 0.05
    const imgWidth = canvas.width * scale
    const imgHeight = canvas.height * scale
    const x = (canvas.width - imgWidth) / 2
    const y = (canvas.height - imgHeight) / 2
    
    ctx.drawImage(lionImgRef.current, x, y, imgWidth, imgHeight)

    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    const fadeProgress = Math.min(elapsed / 1, 1)
    ctx.globalAlpha = fadeProgress
    
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 48px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetX = 2
    ctx.shadowOffsetY = 2

    const lines = [
      "Today, Jonathan is your day.",
      "You gotta go to sleep.",
      "It's night."
    ]
    
    const lineHeight = 70
    const startY = canvas.height / 2 - (lines.length * lineHeight) / 2

    lines.forEach((line, index) => {
      ctx.fillText(line, canvas.width / 2, startY + index * lineHeight)
    })

    ctx.globalAlpha = 1

    if (isPlaying) {
      animationRef.current = requestAnimationFrame(drawFrame)
    }
  }

  const generateVideo = async () => {
    setIsGenerating(true)
    setVideoGenerated(false)
    setCurrentTime(0)

    try {
      await preloadLionImage()

      const canvas = canvasRef.current
      if (!canvas) return

      canvas.width = 1280
      canvas.height = 720

      const ctx = canvas.getContext('2d')
      if (!ctx || !lionImgRef.current) return

      ctx.fillStyle = '#1a1a2e'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(lionImgRef.current, 0, 0, canvas.width, canvas.height)

      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 48px Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
      ctx.shadowBlur = 10
      ctx.shadowOffsetX = 2
      ctx.shadowOffsetY = 2

      const lines = [
        "Today, Jonathan is your day.",
        "You gotta go to sleep.",
        "It's night."
      ]
      
      const lineHeight = 70
      const startY = canvas.height / 2 - (lines.length * lineHeight) / 2

      lines.forEach((line, index) => {
        ctx.fillText(line, canvas.width / 2, startY + index * lineHeight)
      })

      setVideoGenerated(true)
      setIsGenerating(false)

    } catch (error) {
      console.error('Error generating video:', error)
      setIsGenerating(false)
    }
  }

  const playVideo = () => {
    if (!videoGenerated) return

    const utterance = new SpeechSynthesisUtterance(message)
    utterance.rate = 0.9
    utterance.pitch = 0.8
    utterance.volume = 1.0

    const voices = speechSynthesis.getVoices()
    const preferredVoice = voices.find(voice => 
      voice.name.includes('Male') || voice.name.includes('Daniel') || voice.name.includes('David')
    ) || voices[0]
    
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    speechSynthesis.speak(utterance)

    setIsPlaying(true)
    setCurrentTime(0)
    startTimeRef.current = performance.now()
    animationRef.current = requestAnimationFrame(drawFrame)
  }

  const pauseVideo = () => {
    setIsPlaying(false)
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
    speechSynthesis.cancel()
  }

  const downloadVideo = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'lion-message-jonathan.png'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      }
    })
  }

  useEffect(() => {
    speechSynthesis.getVoices()
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      speechSynthesis.cancel()
    }
  }, [])

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl bg-slate-800 border-slate-700">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold text-white mb-2">
            Lion's Bedtime Message
          </CardTitle>
          <CardDescription className="text-slate-300 text-lg">
            A special message for Jonathan
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-slate-900 rounded-lg p-6 text-center">
            <p className="text-white text-xl italic">
              "{message}"
            </p>
          </div>

          <div className="flex flex-col items-center gap-4">
            {!videoGenerated && !isGenerating && (
              <Button
                onClick={generateVideo}
                size="lg"
                className="w-full max-w-md bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Volume2 className="mr-2" />
                Generate Video
              </Button>
            )}

            {isGenerating && (
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-4"></div>
                <p className="text-white text-lg">Generating your video...</p>
                <p className="text-slate-400 text-sm mt-2">Loading lion image and preparing animation...</p>
              </div>
            )}

            {videoGenerated && (
              <div className="w-full space-y-4">
                <div className="bg-black rounded-lg overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    className="w-full"
                  />
                  <div className="bg-slate-900 p-4">
                    <div className="flex items-center gap-4">
                      <span className="text-white text-sm">{formatTime(currentTime)}</span>
                      <div className="flex-1 bg-slate-700 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-purple-500 h-full transition-all duration-100"
                          style={{ width: `${(currentTime / duration) * 100}%` }}
                        />
                      </div>
                      <span className="text-white text-sm">{formatTime(duration)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 justify-center">
                  {!isPlaying ? (
                    <Button
                      onClick={playVideo}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Play className="mr-2" />
                      Play Video
                    </Button>
                  ) : (
                    <Button
                      onClick={pauseVideo}
                      className="bg-orange-600 hover:bg-orange-700 text-white"
                    >
                      <Pause className="mr-2" />
                      Pause
                    </Button>
                  )}
                  <Button
                    onClick={downloadVideo}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Download className="mr-2" />
                    Download Image
                  </Button>
                </div>

                <Button
                  onClick={generateVideo}
                  variant="outline"
                  className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  Generate New Video
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default App
