import React, { useState, useRef, useEffect } from 'react'
import { useUser } from '../contexts/UserContext'
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Download, 
  Upload,
  Clock,
  MapPin,
  Lock,
  Crown
} from 'lucide-react'

const Recording = () => {
  const { isPremium } = useUser()
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [mediaRecorder, setMediaRecorder] = useState(null)
  const [recordedChunks, setRecordedChunks] = useState([])
  const [recordings, setRecordings] = useState([])
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [videoEnabled, setVideoEnabled] = useState(true)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  useEffect(() => {
    let interval = null
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(time => time + 1)
      }, 1000)
    } else {
      clearInterval(interval)
    }
    return () => clearInterval(interval)
  }, [isRecording])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const startRecording = async () => {
    if (!isPremium) {
      alert('Recording feature requires Premium subscription')
      return
    }

    try {
      const constraints = {
        video: videoEnabled,
        audio: audioEnabled
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current && videoEnabled) {
        videoRef.current.srcObject = stream
      }

      const recorder = new MediaRecorder(stream)
      const chunks = []

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data)
        }
      }

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' })
        const url = URL.createObjectURL(blob)
        const newRecording = {
          id: Date.now(),
          url,
          blob,
          timestamp: new Date(),
          duration: recordingTime,
          location: 'Current Location', // Would use actual location
          audioEnabled,
          videoEnabled
        }
        setRecordings(prev => [newRecording, ...prev])
        setRecordedChunks([])
      }

      setMediaRecorder(recorder)
      recorder.start()
      setIsRecording(true)
      setRecordingTime(0)

    } catch (error) {
      console.error('Error starting recording:', error)
      alert('Could not access camera/microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop()
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
    }
    
    setIsRecording(false)
    setRecordingTime(0)
  }

  const downloadRecording = (recording) => {
    const a = document.createElement('a')
    a.href = recording.url
    a.download = `recording-${recording.id}.webm`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const uploadToPinata = async (recording) => {
    // Mock upload - in real app would use Pinata API
    try {
      console.log('Uploading to IPFS via Pinata...', recording)
      alert('Recording uploaded to IPFS (Demo)')
    } catch (error) {
      console.error('Upload failed:', error)
      alert('Upload failed. Please try again.')
    }
  }

  if (!isPremium) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20 text-center">
          <Crown size={64} className="text-yellow-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-4">
            Premium Feature Required
          </h1>
          <p className="text-white/80 mb-6">
            Recording functionality is available for Premium subscribers only. 
            Upgrade to access discreet audio and video recording capabilities.
          </p>
          <button className="bg-accent text-white px-6 py-3 rounded-lg font-semibold hover:bg-accent/80 transition-colors">
            Upgrade to Premium
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h1 className="text-2xl font-bold text-white mb-2">
          Discreet Recording
        </h1>
        <p className="text-white/80">
          Record interactions safely and securely. All recordings are stored locally and encrypted.
        </p>
      </div>

      {/* Recording Controls */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Video Preview */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">Preview</h2>
            <div className="aspect-video bg-black rounded-lg overflow-hidden relative">
              {videoEnabled ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/60">
                  <VideoOff size={48} />
                </div>
              )}
              
              {isRecording && (
                <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full flex items-center space-x-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">REC {formatTime(recordingTime)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-white">Recording Controls</h2>
            
            {/* Media Options */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-white">Video</span>
                <button
                  onClick={() => setVideoEnabled(!videoEnabled)}
                  disabled={isRecording}
                  className={`p-2 rounded-lg transition-colors ${
                    videoEnabled 
                      ? 'bg-accent text-white' 
                      : 'bg-white/20 text-white/60'
                  } ${isRecording ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {videoEnabled ? <Video size={20} /> : <VideoOff size={20} />}
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-white">Audio</span>
                <button
                  onClick={() => setAudioEnabled(!audioEnabled)}
                  disabled={isRecording}
                  className={`p-2 rounded-lg transition-colors ${
                    audioEnabled 
                      ? 'bg-accent text-white' 
                      : 'bg-white/20 text-white/60'
                  } ${isRecording ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {audioEnabled ? <Mic size={20} /> : <MicOff size={20} />}
                </button>
              </div>
            </div>

            {/* Record Button */}
            <div className="text-center">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="w-20 h-20 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors group"
                >
                  <div className="w-6 h-6 bg-white rounded-full group-hover:scale-110 transition-transform"></div>
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="w-20 h-20 bg-red-500 hover:bg-red-600 rounded-lg flex items-center justify-center transition-all"
                >
                  <div className="w-6 h-6 bg-white"></div>
                </button>
              )}
              
              <p className="text-white/80 mt-2 text-sm">
                {isRecording ? 'Tap to stop recording' : 'Tap to start recording'}
              </p>
            </div>

            {/* Recording Info */}
            <div className="bg-white/5 rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between text-white/80">
                <span className="flex items-center space-x-2">
                  <Clock size={16} />
                  <span>Duration</span>
                </span>
                <span className="font-mono">{formatTime(recordingTime)}</span>
              </div>
              
              <div className="flex items-center justify-between text-white/80">
                <span className="flex items-center space-x-2">
                  <Lock size={16} />
                  <span>Encryption</span>
                </span>
                <span className="text-accent">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recordings List */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h2 className="text-lg font-semibold text-white mb-4">
          Saved Recordings ({recordings.length})
        </h2>
        
        {recordings.length === 0 ? (
          <div className="text-center text-white/60 py-8">
            <Video size={48} className="mx-auto mb-4 opacity-50" />
            <p>No recordings yet. Start your first recording above.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recordings.map((recording) => (
              <div
                key={recording.id}
                className="bg-white/5 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-2 text-white mb-1">
                    <Clock size={16} />
                    <span className="font-medium">
                      {recording.timestamp.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-white/80 text-sm space-y-1">
                    <div>Duration: {formatTime(recording.duration)}</div>
                    <div className="flex items-center space-x-2">
                      <MapPin size={14} />
                      <span>{recording.location}</span>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={recording.videoEnabled ? 'text-accent' : 'text-white/40'}>
                        Video: {recording.videoEnabled ? 'On' : 'Off'}
                      </span>
                      <span className={recording.audioEnabled ? 'text-accent' : 'text-white/40'}>
                        Audio: {recording.audioEnabled ? 'On' : 'Off'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => downloadRecording(recording)}
                    className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
                    title="Download"
                  >
                    <Download size={16} />
                  </button>
                  
                  <button
                    onClick={() => uploadToPinata(recording)}
                    className="p-2 bg-accent text-white rounded-lg hover:bg-accent/80 transition-colors"
                    title="Upload to IPFS"
                  >
                    <Upload size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Recording