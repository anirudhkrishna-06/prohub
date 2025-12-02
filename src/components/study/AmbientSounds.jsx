import React, { useState, useRef, useEffect } from 'react'
import { Volume2, VolumeX, Music, Waves, Wind, CloudRain, Coffee } from 'lucide-react'

const AMBIENT_SOUNDS = [
  {
    id: 'rain',
    name: 'Gentle Rain',
    icon: CloudRain,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    description: 'Soothing rain sounds for deep focus',
    audioUrl: 'https://assets.mixkit.co/sfx/preview/mixkit-rain-loop-1245.mp3'
  },
  {
    id: 'waves',
    name: 'Ocean Waves',
    icon: Waves,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-100',
    description: 'Calming ocean waves for relaxation',
    audioUrl: 'https://assets.mixkit.co/sfx/preview/mixkit-waves-on-the-beach-1258.mp3'
  },
  {
    id: 'wind',
    name: 'Forest Wind',
    icon: Wind,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    description: 'Gentle wind through trees',
    audioUrl: 'https://assets.mixkit.co/sfx/preview/mixkit-forest-wind-1350.mp3'
  },
  {
    id: 'coffee',
    name: 'Coffee Shop',
    icon: Coffee,
    color: 'text-amber-600',
    bgColor: 'bg-amber-100',
    description: 'Subtle background chatter',
    audioUrl: 'https://assets.mixkit.co/sfx/preview/mixkit-busy-coffee-shop-755.mp3'
  },
  {
    id: 'lofi',
    name: 'Lo-fi Beats',
    icon: Music,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    description: 'Chill lo-fi study beats',
    audioUrl: 'https://assets.mixkit.co/music/preview/mixkit-chill-hop-164.mp3'
  }
]

function AmbientSounds() {
  const [selectedSound, setSelectedSound] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.5)
  const audioRefs = useRef({})

  // Initialize audio elements
  useEffect(() => {
    AMBIENT_SOUNDS.forEach(sound => {
      if (!audioRefs.current[sound.id]) {
        const audio = new Audio(sound.audioUrl)
        audio.loop = true
        audio.volume = volume
        audioRefs.current[sound.id] = audio
      }
    })

    return () => {
      // Cleanup audio elements
      Object.values(audioRefs.current).forEach(audio => {
        audio.pause()
        audio.currentTime = 0
      })
    }
  }, [])

  // Handle volume changes
  useEffect(() => {
    Object.values(audioRefs.current).forEach(audio => {
      if (audio) {
        audio.volume = volume
      }
    })
  }, [volume])

  const handleSoundSelect = (soundId) => {
    // Stop currently playing sound
    if (selectedSound && audioRefs.current[selectedSound]) {
      audioRefs.current[selectedSound].pause()
      audioRefs.current[selectedSound].currentTime = 0
    }

    if (selectedSound === soundId) {
      // Toggle off
      setSelectedSound(null)
      setIsPlaying(false)
    } else {
      // Play new sound
      setSelectedSound(soundId)
      const audio = audioRefs.current[soundId]
      if (audio) {
        audio.play()
        setIsPlaying(true)
      }
    }
  }

  const togglePlayPause = () => {
    if (selectedSound && audioRefs.current[selectedSound]) {
      const audio = audioRefs.current[selectedSound]
      if (isPlaying) {
        audio.pause()
        setIsPlaying(false)
      } else {
        audio.play()
        setIsPlaying(true)
      }
    }
  }

  const stopAllSounds = () => {
    Object.values(audioRefs.current).forEach(audio => {
      audio.pause()
      audio.currentTime = 0
    })
    setSelectedSound(null)
    setIsPlaying(false)
  }

  const currentSound = AMBIENT_SOUNDS.find(s => s.id === selectedSound)
  const Icon = currentSound?.icon || Music

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg">
            <Music className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Ambient Sounds</h3>
            <p className="text-sm text-gray-500">Enhance your focus with background sounds</p>
          </div>
        </div>
        
        {selectedSound && (
          <button
            onClick={stopAllSounds}
            className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
          >
            <VolumeX className="w-4 h-4" />
            Stop All
          </button>
        )}
      </div>

      {/* Volume Control */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Volume</span>
          <span className="text-sm text-gray-500">{Math.round(volume * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          style={{
            background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${volume * 100}%, #e5e7eb ${volume * 100}%, #e5e7eb 100%)`
          }}
        />
      </div>

      {/* Sound Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        {AMBIENT_SOUNDS.map(sound => {
          const SoundIcon = sound.icon
          const isSelected = selectedSound === sound.id
          
          return (
            <button
              key={sound.id}
              onClick={() => handleSoundSelect(sound.id)}
              className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                isSelected
                  ? `${sound.bgColor} border-${sound.color.replace('text-', '')} transform scale-105 shadow-sm`
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
              }`}
            >
              <div className="flex flex-col items-center gap-2">
                <div className={`p-3 rounded-lg ${isSelected ? sound.bgColor : 'bg-white'}`}>
                  <SoundIcon className={`w-5 h-5 ${isSelected ? sound.color : 'text-gray-400'}`} />
                </div>
                <div className="text-center">
                  <span className={`text-sm font-medium ${
                    isSelected ? sound.color : 'text-gray-700'
                  }`}>
                    {sound.name}
                  </span>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    {isSelected && isPlaying && (
                      <>
                        <div className="w-1 h-3 bg-current rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                        <div className="w-1 h-4 bg-current rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                        <div className="w-1 h-3 bg-current rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                      </>
                    )}
                  </div>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Now Playing */}
      {currentSound && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg">
                <Icon className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Now Playing</h4>
                <p className="text-sm text-purple-600">{currentSound.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={togglePlayPause}
                className="p-2 bg-white rounded-full hover:bg-gray-50 transition-colors shadow-sm"
              >
                {isPlaying ? (
                  <VolumeX className="w-4 h-4 text-gray-600" />
                ) : (
                  <Volume2 className="w-4 h-4 text-gray-600" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AmbientSounds