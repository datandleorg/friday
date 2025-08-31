# Friday Minimalist High-Tech Ring Visualizer with Whisper Transcription ✨

A sophisticated, minimalist audio visualizer that creates a high-tech radar-like interface with concentric rings, dashed segments, and scanning effects. **Now with live Whisper audio-to-text transcription!** Built with Electron.js for a clean, futuristic desktop experience.

## ✨ Features

- 🎵 **Minimalist High-Tech Design**: Clean, sophisticated interface inspired by radar and data visualization
- 🔄 **Concentric Ring System**: 12 concentric rings with different patterns and behaviors
- 📡 **Radar-like Scanning**: Rotating scan line with dynamic arc effects
- 🎨 **Multiple Ring Types**: Solid, dotted, dashed, and audio-responsive rings
- 🎤 **Auto-start Microphone**: Automatically requests and starts microphone access
- 🌙 **Pure Black Background**: Crisp white elements on black for maximum contrast
- ⌨️ **Keyboard Shortcuts**: Space bar to start/stop visualization
- 🍎 **macOS Optimized**: Clean title bar and native window behavior
- 🗣️ **Live Whisper Transcription**: Real-time audio-to-text using OpenAI's Whisper API
- ⚡ **Automatic Processing**: Transcribes audio every 5 seconds automatically

## 🎨 Visualization Style

The app creates a sophisticated, high-tech visualization featuring:

- **Concentric Rings**: 12 rings with varying diameters and patterns
- **Ring Types**: 
  - **Solid Rings** (innermost): Clean, continuous circles
  - **Dotted Rings** (mid-range): Evenly spaced dots
  - **Dashed Rings** (outer): Short line segments
  - **Audio-Responsive Rings** (outermost): Frequency-based bars that extend outward
- **Scanning Effect**: Rotating scan line with trailing arc
- **Center Core**: Multi-layered central point with solid and outlined circles
- **Dynamic Opacity**: Rings respond to audio intensity with varying transparency

## 🗣️ Whisper Transcription

The app now includes live audio-to-text transcription:

- **Automatic Recording**: Continuously records audio in 5-second chunks
- **Real-time Processing**: Sends audio to OpenAI's Whisper API for transcription
- **Live Display**: Shows transcriptions with timestamps below the visualization
- **Smart History**: Keeps last 10 transcriptions for reference
- **Status Indicators**: Shows recording and transcription status with animated loader

## 🚀 Getting Started

### Prerequisites
- **Node.js** (version 16 or higher)
- **npm** (comes with Node.js)
- **macOS** (for testing on your system)
- **Microphone** (built-in or external)
- **OpenAI API Key** (for Whisper transcription)

### OpenAI API Setup

1. **Get your API key** from [OpenAI Platform](https://platform.openai.com/api-keys)
2. **Create a .env file** in the friday folder:
   ```bash
   cd friday
   cp env.example .env
   ```
3. **Edit .env file** and add your API key:
   ```
   OPENAI_API_KEY=sk-your_actual_api_key_here
   ```

### Installation

1. **Navigate to the project directory:**
   ```bash
   cd friday
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the application:**
   ```bash
   npm start
   ```

## 🎮 Usage

### Automatic Start
- The app automatically requests microphone access when launched
- Visualization begins automatically after 1 second
- Transcription recording starts immediately
- No complex setup or configuration needed

### What You'll See
- A pure black background that fills the entire window
- 12 concentric white rings with different patterns
- Innermost rings are solid, mid-range rings are dotted
- Outer rings feature dashed segments with varying lengths
- A rotating scan line that sweeps around the visualization
- Rings respond to audio with dynamic opacity changes
- Center core with multiple layered circles
- **Live transcription panel at the bottom** showing your speech in real-time

### Transcription Features
- **Status Display**: Shows current recording/transcription status
- **Animated Loader**: Spinning indicator during transcription
- **Timestamped Results**: Each transcription includes time
- **Scrollable History**: View last 10 transcriptions
- **Automatic Updates**: New transcriptions appear automatically

## 🛠️ Development

- **Start with DevTools:**
  ```bash
  npm run dev
  ```

- **Build for distribution:**
  ```bash
  npm run build
  ```

## 📁 Project Structure

```
friday/
├── main.js              # Simplified Electron main process
├── preload.js           # Secure IPC communication with env support
├── index.html           # Minimalist HTML interface with transcription
├── styles.css           # Dark theme CSS with transcription styles
├── renderer.js          # High-tech ring visualization + Whisper engine
├── package.json         # Project configuration with dependencies
├── env.example          # Environment variables template
└── README.md            # This file
```

## 🔧 Technical Details

### Audio Processing
- **Web Audio API**: High-quality audio capture and analysis
- **FFT Analysis**: 512-point FFT for detailed frequency data
- **Real-time Processing**: 60fps visualization updates
- **Auto-permission**: Streamlined microphone access

### Visualization Engine
- **Canvas 2D**: High-performance 2D rendering with crisp lines
- **Ring System**: Dynamic ring generation with different patterns
- **Scanning Effect**: Rotating scan line with arc visualization
- **Pattern Generation**: Algorithmic creation of dotted and dashed patterns

### Whisper Integration
- **MediaRecorder API**: Captures audio in WebM format
- **Chunked Processing**: Processes audio in 5-second segments
- **OpenAI API**: Sends audio to Whisper-1 model
- **Real-time Display**: Updates transcription display immediately
- **Error Handling**: Graceful fallback if API calls fail

### Ring Pattern System
- **Solid Rings**: Continuous circles for core elements
- **Dotted Rings**: Evenly spaced dots using arc calculations
- **Dashed Rings**: Line segments with configurable lengths and gaps
- **Audio-Responsive Rings**: Variable segments with audio-responsive opacity

### Performance Features
- **Optimized Rendering**: Efficient canvas operations with minimal redraws
- **Memory Management**: Proper cleanup of audio contexts and streams
- **Responsive Design**: Automatic canvas resizing
- **Smooth Animation**: RequestAnimationFrame for 60fps

## 🎯 Customization

### Visual Effects
- Modify ring count in `maxRings` variable
- Adjust dash lengths and gaps for different patterns
- Change scanning speed and arc size
- Modify center core dimensions

### Audio Parameters
- Change FFT size for different frequency resolution
- Adjust smoothing constants for animation
- Modify ring opacity ranges based on audio intensity

### Transcription Settings
- Adjust recording chunk size (currently 5 seconds)
- Modify transcription history length (currently 10 entries)
- Change API endpoint or model parameters
- Customize status messages and loader appearance

### Ring Behavior
- Customize ring types and patterns
- Adjust rotation speeds for different rings
- Modify scanning effect parameters
- Change pattern density and spacing

## 🚨 Troubleshooting

### Microphone Issues
- **Permission Denied**: The app will automatically retry with different constraints
- **No Audio**: Check system microphone settings and permissions
- **Poor Performance**: Close other audio applications

### Transcription Issues
- **API Key Error**: Ensure your .env file contains the correct OpenAI API key
- **No Transcription**: Check internet connection and API key validity
- **Slow Transcription**: Whisper API response times vary based on server load

### Browser Compatibility
- **Chrome/Edge**: Full support
- **Firefox**: Full support
- **Safari**: Limited support (Web Audio API restrictions)

## 🎨 Design Philosophy

This visualizer is designed to be:
- **Minimalist**: Clean, uncluttered interface focused on the visualization
- **High-Tech**: Sophisticated, radar-like aesthetic
- **Responsive**: Every sound creates subtle changes in ring opacity
- **Immersive**: Full-screen experience that feels like a futuristic interface
- **Informative**: Live transcription adds practical value to the visual experience

## 📱 Responsive Design

- **Full-screen Canvas**: Visualization fills the entire window
- **Automatic Scaling**: Adapts to any window size
- **High DPI Support**: Crisp rendering on Retina displays
- **Window Resizing**: Smoothly handles window size changes
- **Transcription Panel**: Responsive layout that works on all screen sizes

## 🔮 Future Enhancements

Potential additions:
- **Color Themes**: Different color schemes for rings
- **Pattern Variations**: More complex ring patterns
- **3D Effects**: Depth and perspective to rings
- **Export Options**: Save transcriptions as text files
- **Custom Patterns**: User-defined ring configurations
- **Multiple Languages**: Support for different Whisper language models
- **Real-time Translation**: Add translation capabilities

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🆘 Support

If you encounter issues:
1. Check microphone permissions in system settings
2. Ensure Web Audio API is supported
3. Verify your OpenAI API key is correct in .env file
4. Check internet connection for API calls
5. Check browser console for error messages
6. Verify microphone is working in other applications

---

**Experience the future of audio visualization with live transcription! ✨🎵🗣️**

Built with ❤️ using Electron.js, Web Audio API & OpenAI Whisper
