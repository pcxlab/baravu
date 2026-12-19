import { useEffect, useRef, useState } from 'react'
import './App.css'

function App() {
  const [isRecording, setIsRecording] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [transcription, setTranscription] = useState('')
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [error, setError] = useState('')

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  async function startRecording() {
    try {
      setError('')
      setAudioUrl(null)

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      })

      streamRef.current = stream

      // Create audio recorder
      const recorder = new MediaRecorder(stream)

      mediaRecorderRef.current = recorder
      audioChunksRef.current = []

      // Collect recorded audio
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      // Process recording when stopped
      recorder.onstop = async () => {
  const audioBlob = new Blob(audioChunksRef.current, {
    type: recorder.mimeType || 'audio/webm',
  })

  // Keep the recording available for playback and download.
  const url = URL.createObjectURL(audioBlob)
  setAudioUrl(url)

  // Release the microphone.
  stream.getTracks().forEach((track) => track.stop())
  streamRef.current = null

  // Send audio to the Python API.
  try {
    setIsTranscribing(true)
    setError('')

    const formData = new FormData()

    formData.append(
      'file',
      audioBlob,
      'baravu-recording.webm'
    )

    const response = await fetch(
      'http://127.0.0.1:8000/transcribe',
      {
        method: 'POST',
        body: formData,
      }
    )

    if (!response.ok) {
      throw new Error('Transcription request failed.')
    }

    const result = await response.json()

    setTranscription(result.text)

  } catch (err) {
    console.error('Transcription error:', err)
    setError('Unable to transcribe audio. Please try again.')
  } finally {
    setIsTranscribing(false)
  }
}

      recorder.start()
      setIsRecording(true)

    } catch (err) {
      console.error('Microphone error:', err)

      setError(
        'Unable to access the microphone. Please check microphone permissions.'
      )

      setIsRecording(false)
    }
  }

  function stopRecording() {
    const recorder = mediaRecorderRef.current

    if (recorder && recorder.state !== 'inactive') {
      recorder.stop()
    }

    setIsRecording(false)
  }

  function toggleRecording() {
    if (isRecording) {
      stopRecording()
    } else {
      void startRecording()
    }
  }

  // Clean up microphone and audio resources
  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current

      if (recorder && recorder.state !== 'inactive') {
        recorder.stop()
      }

      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  return (
    <div className="app-container">

      <header className="app-header">
        <div className="brand">
          <div className="brand-icon">B</div>
          <span>Baravu</span>
        </div>

        <div className="header-actions">
          <button className="header-button">History</button>
          <button className="header-button">Settings</button>
        </div>
      </header>

      <main className="workspace">

        <div className="welcome-section">
          <h1>Your voice, beautifully written.</h1>
          <p>Speak naturally. Let Baravu handle the typing.</p>
        </div>

        <section className="recording-card">

          <div className="recording-status">
            <span className={`status-dot ${isRecording ? 'active' : ''}`}></span>
            {isRecording ? 'Recording...' : 'Ready to listen'}
          </div>

          <button
            className={`record-button ${isRecording ? 'recording' : ''}`}
            onClick={toggleRecording}
            aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          >
            {isRecording ? '■' : '🎙'}
          </button>

          <h2>{isRecording ? 'Listening to you...' : 'Start speaking'}</h2>

          <p className="recording-description">
            {isRecording
              ? 'Press the button to stop.'
              : 'Click the microphone button to begin.'}
          </p>

          <div className="shortcut-hint">
            Global shortcut coming soon
          </div>

          {error && (
            <p role="alert" style={{ color: '#ed5268', marginTop: '15px' }}>
              {error}
            </p>
          )}

        </section>

        {audioUrl && (
          <section className="transcription-card">
            <h3>Recorded Audio</h3>

            <audio
              controls
              src={audioUrl}
              style={{ width: '100%', marginTop: '15px' }}
            />

            <a
              href={audioUrl}
              download="baravu-recording.webm"
              className="header-button"
              style={{
                display: 'inline-block',
                marginTop: '15px',
                textDecoration: 'none',
              }}
            >
              Download Recording
            </a>
          </section>
        )}

        <section className="transcription-card">

          <div className="transcription-header">
            <h3>
              {isTranscribing ? 'Transcribing...' : 'Transcription'}
            </h3>
            <span>Draft</span>
          </div>

          <textarea
            value={transcription}
            onChange={(event) => setTranscription(event.target.value)}
            placeholder="Your transcribed text will appear here..."
          />

          <div className="transcription-footer">
            <span>{transcription.length} characters</span>

            <button
              onClick={() => setTranscription('')}
              disabled={!transcription}
            >
              Clear text
            </button>
          </div>

        </section>

      </main>

      <footer className="app-footer">
        <span>Baravu</span>
        <span>Voice typing, simplified.</span>
      </footer>

    </div>
  )
}

export default App