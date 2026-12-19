import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'

function App() {
  const [isRecording, setIsRecording] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  const [originalTranscription, setOriginalTranscription] = useState('')
  const [improvedTranscription, setImprovedTranscription] = useState('')

  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [copyStatus, setCopyStatus] = useState('')
  const [insertStatus, setInsertStatus] = useState('')

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const toggleRecordingRef = useRef<() => void>(() => {})

  async function startRecording() {
    try {
      setError('')
      setCopyStatus('')
      setInsertStatus('')
      setAudioUrl(null)
      setOriginalTranscription('')
      setImprovedTranscription('')

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      })

      streamRef.current = stream

      const recorder = new MediaRecorder(stream)

      mediaRecorderRef.current = recorder
      audioChunksRef.current = []

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        })

        const url = URL.createObjectURL(audioBlob)
        setAudioUrl(url)

        stream.getTracks().forEach((track) => track.stop())
        streamRef.current = null

        try {
          setIsTranscribing(true)
          setError('')

          const formData = new FormData()

          formData.append(
            'file',
            audioBlob,
            'baravu-recording.webm'
          )

          const transcriptionResponse = await fetch(
            'http://127.0.0.1:8000/transcribe',
            {
              method: 'POST',
              body: formData,
            }
          )

          if (!transcriptionResponse.ok) {
            throw new Error('Transcription request failed.')
          }

          const transcriptionResult = await transcriptionResponse.json()
          const originalText = transcriptionResult.text

          setOriginalTranscription(originalText)

          if (!originalText || !originalText.trim()) {
            throw new Error('No speech was detected in the recording.')
          }

          setIsTranscribing(false)
          setIsProcessing(true)

          const processingResponse = await fetch(
            'http://127.0.0.1:8000/process-text',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                text: originalText,
              }),
            }
          )

          if (!processingResponse.ok) {
            throw new Error('AI text processing request failed.')
          }

          const processingResult = await processingResponse.json()
          const improvedText = processingResult.improved_text

          if (typeof improvedText !== 'string' || !improvedText.trim()) {
            throw new Error('AI did not return any improved text.')
          }

          setImprovedTranscription(improvedText)

          // Automatically paste the improved text into the active Windows application.
          try {
            setInsertStatus('Inserting...')
            await window.baravu.autoInsertText(improvedText)
            setInsertStatus('Inserted!')

            window.setTimeout(() => {
              setInsertStatus('')
            }, 2000)
          } catch (insertError) {
            console.error('Automatic text insertion error:', insertError)
            setInsertStatus('')
            setError(
              insertError instanceof Error
                ? `Text was improved, but automatic insertion failed: ${insertError.message}`
                : 'Text was improved, but automatic insertion failed.'
            )
          }

        } catch (err) {
          console.error('Processing error:', err)

          setError(
            err instanceof Error
              ? err.message
              : 'Unable to process the recording.'
          )
        } finally {
          setIsTranscribing(false)
          setIsProcessing(false)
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

  const toggleRecording = useCallback(() => {
    if (isTranscribing || isProcessing) {
      return
    }

    if (isRecording) {
      stopRecording()
    } else {
      void startRecording()
    }
  }, [isRecording, isTranscribing, isProcessing])

  // Keep the latest recording function available to the global shortcut.
  useEffect(() => {
    toggleRecordingRef.current = toggleRecording
  }, [toggleRecording])

  // Listen for the Electron global keyboard shortcut.
  useEffect(() => {
    return window.baravu.onToggleRecording(() => {
      toggleRecordingRef.current()
    })
  }, [])

  async function copyImprovedText() {
    try {
      await window.baravu.copyText(improvedTranscription)

      setCopyStatus('Copied!')

      window.setTimeout(() => {
        setCopyStatus('')
      }, 2000)

    } catch (err) {
      console.error('Clipboard error:', err)
      setError('Unable to copy text to clipboard.')
    }
  }

  async function insertImprovedText() {
    try {
      setError('')
      setInsertStatus('Inserting...')

      await window.baravu.insertText(improvedTranscription)

      setInsertStatus('Inserted!')

      window.setTimeout(() => {
        setInsertStatus('')
      }, 2000)

    } catch (err) {
      console.error('Text insertion error:', err)
      setInsertStatus('')
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to insert text.'
      )
    }
  }

  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current

      if (recorder && recorder.state !== 'inactive') {
        recorder.stop()
      }

      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  const isBusy = isTranscribing || isProcessing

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

            {isRecording
              ? 'Recording...'
              : isTranscribing
                ? 'Transcribing audio...'
                : isProcessing
                  ? 'Improving your text with AI...'
                  : 'Ready to listen'}
          </div>

          <button
            className={`record-button ${isRecording ? 'recording' : ''}`}
            onClick={toggleRecording}
            disabled={isBusy}
            aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          >
            {isRecording ? '■' : '🎙'}
          </button>

          <h2>
            {isRecording
              ? 'Listening to you...'
              : isTranscribing
                ? 'Converting speech to text...'
                : isProcessing
                  ? 'Making your text better...'
                  : 'Start speaking'}
          </h2>

          <p className="recording-description">
            {isRecording
              ? 'Press the shortcut or button to stop.'
              : isBusy
                ? 'Please wait while Baravu processes your recording.'
                : 'Click the microphone or press Ctrl + Shift + Space to begin.'}
          </p>

          <div className="shortcut-hint">
            Global shortcut: Ctrl + Shift + Space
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

        {originalTranscription && (
          <section className="transcription-card">

            <div className="transcription-header">
              <h3>Original Transcription</h3>
              <span>Whisper</span>
            </div>

            <textarea
              value={originalTranscription}
              readOnly
              placeholder="Original transcription will appear here..."
            />

            <div className="transcription-footer">
              <span>{originalTranscription.length} characters</span>
            </div>

          </section>
        )}

        {improvedTranscription && (
          <section className="transcription-card">

            <div className="transcription-header">
              <h3>AI-Improved Text</h3>
              <span>Gemini</span>
            </div>

            <textarea
              value={improvedTranscription}
              onChange={(event) => {
                setImprovedTranscription(event.target.value)
                setInsertStatus('')
              }}
              placeholder="Your improved text will appear here..."
            />

            <div className="transcription-footer">
              <span>{improvedTranscription.length} characters</span>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => {
                    setImprovedTranscription('')
                    setCopyStatus('')
                    setInsertStatus('')
                  }}
                  disabled={!improvedTranscription}
                >
                  Clear text
                </button>

                <button
                  onClick={copyImprovedText}
                  disabled={!improvedTranscription.trim()}
                >
                  {copyStatus || 'Copy text'}
                </button>

                <button
                  onClick={insertImprovedText}
                  disabled={!improvedTranscription.trim() || isBusy}
                >
                  {insertStatus || 'Insert Text'}
                </button>
              </div>
            </div>

          </section>
        )}

      </main>

      <footer className="app-footer">
        <span>Baravu</span>
        <span>Voice typing, simplified.</span>
      </footer>

    </div>
  )
}

export default App