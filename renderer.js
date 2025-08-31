/**
 * Space-Triggered Audio Visualizer with Whisper Transcription
 * Features:
 * - Real-time audio visualization with enhanced effects
 * - Space bar long press to trigger recording and transcription
 * - Beautiful circular waveform and frequency visualization
 * - OpenAI Whisper API integration
 */

class SpaceTriggeredVoiceListener {
    constructor() {
        console.log('🚀 Initializing Space-Triggered Voice Listener...');
        
        // Canvas and rendering
        this.canvas = null;
        this.ctx = null;
        this.animationId = null;
        
        // Audio system
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.dataArray = null;
        this.audioStream = null;
        this.audioLevel = 0;
        
        // Space bar interaction
        this.spacePressed = false;
        this.spaceStartTime = null;
        this.longPressThreshold = 300; // 300ms for long press
        this.isLongPress = false;
        
        // Recording and transcription
        this.mediaRecorder = null;
        this.isRecording = false;
        this.audioChunks = [];
        this.isTranscribing = false;
        
        // Transcription state
        this.currentTranscription = '';
        this.transcriptionHistory = [];
        this.maxHistoryItems = 10;
        
        // AI Chat state
        this.conversationHistory = [];
        this.maxConversationItems = 10;
        this.isProcessingAI = false;
        this.isPlayingTTS = false;
        
        // Visualization state
        this.waveformData = [];
        this.frequencyData = [];
        this.rotationAngle = 0;
        this.pulseIntensity = 0;
        
        // UI elements
        this.transcriptionContainer = null;
        this.transcriptionText = null;
        this.loader = null;
        this.resetButton = null;
        
        // Initialize
        this.initializeElements();
        this.setupEventListeners();
        this.startAudioSystem();
        
        console.log('✨ Space-Triggered Voice Listener with AI Chat initialized!');
    }
    
    async startAudioSystem() {
        console.log('🎤 Starting audio system for visualization...');
        
        try {
            // Get microphone stream for visualization
            this.audioStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    noiseSuppression: false, // Keep natural audio for better visualization
                    echoCancellation: true,
                    sampleRate: 44100, // Higher quality for visualization
                    channelCount: 1
                }
            });
            
            console.log('✅ Microphone access granted');
            
            // Set up audio context for visualization
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.microphone = this.audioContext.createMediaStreamSource(this.audioStream);
            
            // Configure analyser for better visualization
            this.analyser.fftSize = 2048; // Higher resolution for better visuals
            this.analyser.smoothingTimeConstant = 0.8; // Smoother animation
            this.analyser.minDecibels = -90;
            this.analyser.maxDecibels = -10;
            
            // Connect audio nodes
            this.microphone.connect(this.analyser);
            
            // Create data arrays for visualization
            this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            this.waveformData = new Uint8Array(this.analyser.fftSize);
            
            // Start visualization
            this.startVisualization();
            
            console.log('✅ Audio system ready for visualization');
            
        } catch (error) {
            console.error('❌ Error starting audio system:', error);
        }
    }
    
    handleSpaceKeyDown(event) {
        if (event.code === 'Space' && !this.spacePressed) {
            event.preventDefault();
            this.spacePressed = true;
            this.spaceStartTime = Date.now();
            this.isLongPress = false;
            
            console.log('⌨️ Space key pressed');
            
            // Start long press timer
            setTimeout(() => {
                if (this.spacePressed && Date.now() - this.spaceStartTime >= this.longPressThreshold) {
                    this.isLongPress = true;
                    this.startRecording();
                    console.log('🎤 Long press detected - starting recording');
                }
            }, this.longPressThreshold);
        }
    }
    
    handleSpaceKeyUp(event) {
        if (event.code === 'Space' && this.spacePressed) {
            event.preventDefault();
            this.spacePressed = false;
            
            if (this.isLongPress && this.isRecording) {
                this.stopRecording();
                console.log('🛑 Space released - stopping recording');
            }
            
            this.isLongPress = false;
        }
    }
    
    getAverageAmplitude() {
        if (!this.dataArray) return 0;
        
        let sum = 0;
        for (let i = 0; i < this.dataArray.length; i++) {
            sum += this.dataArray[i];
        }
        return sum / this.dataArray.length;
    }
    
    startRecording() {
        if (this.isRecording) return;
        
        try {
            console.log('📹 Starting audio recording...');
            
            // Show visual feedback
            this.showRecordingIndicator();
            
            // Create MediaRecorder for speech segment
            this.mediaRecorder = new MediaRecorder(this.audioStream, {
                mimeType: 'audio/webm;codecs=opus'
            });
            
            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };
            
            this.mediaRecorder.onstop = () => {
                this.hideRecordingIndicator();
                this.processRecordedAudio();
            };
            
            // Start recording
            this.audioChunks = [];
            this.mediaRecorder.start();
            this.isRecording = true;
            
            console.log('✅ Recording started');
            
        } catch (error) {
            console.error('❌ Error starting recording:', error);
        }
    }
    
    stopRecording() {
        if (!this.isRecording || !this.mediaRecorder) return;
        
        try {
            console.log('⏹️ Stopping audio recording...');
            this.mediaRecorder.stop();
            this.isRecording = false;
            
        } catch (error) {
            console.error('❌ Error stopping recording:', error);
        }
    }
    
    async processRecordedAudio() {
        if (this.audioChunks.length === 0) return;
        
        try {
            console.log('📦 Processing recorded audio...');
            
            // Create audio blob
            const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
            this.audioChunks = [];
            
            // Show loader
            this.showLoader();
            
            // Transcribe with Whisper
            const transcription = await this.transcribeWithWhisper(audioBlob);
            
            if (transcription && transcription.trim()) {
                console.log('📝 Transcription result:', transcription);
                this.addFinalTranscription(transcription);
            } else {
                console.log('⚠️ No transcription received');
                this.showTemporaryMessage('No speech detected');
            }
            
        } catch (error) {
            console.error('❌ Error processing recorded audio:', error);
            this.showTemporaryMessage('Error processing audio');
        } finally {
            this.hideLoader();
        }
    }
    
    showRecordingIndicator() {
        if (this.transcriptionText) {
            this.transcriptionText.innerHTML = `
                <div class="recording-indicator">
                    <div class="recording-dot"></div>
                    <span>Recording... (Release space to stop)</span>
                </div>
            `;
        }
    }
    
    hideRecordingIndicator() {
        // Will be cleared when transcription updates or shows message
    }
    
    showTemporaryMessage(message) {
        if (this.transcriptionText) {
            this.transcriptionText.innerHTML = `
                <div class="temporary-message">${message}</div>
            `;
            
            // Clear after 3 seconds
            setTimeout(() => {
                this.updateTranscriptionDisplay();
            }, 3000);
        }
    }
    
    async transcribeWithWhisper(audioBlob) {
        console.log('🤖 Calling Whisper API...');
        console.log('📦 Audio blob size:', audioBlob.size, 'bytes');
        
        try {
            // Get API key
            const apiKey = window.electronAPI?.getOpenAIApiKey();
            if (!apiKey) {
                console.error('❌ No API key available');
                throw new Error('OpenAI API key not found. Please check your .env file.');
            }
            
            console.log('🔑 API key retrieved successfully, length:', apiKey.length);
            
            // Create FormData
            const formData = new FormData();
            formData.append('file', audioBlob, 'speech.webm');
            formData.append('model', 'whisper-1');
            formData.append('response_format', 'json');
            
            console.log('📤 Sending request to Whisper API...');
            const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`
                },
                body: formData
            });
            
            console.log('📥 Response status:', response.status);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ HTTP error response:', response.status, errorText);
                throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
            }
            
            const result = await response.json();
            console.log('✅ Whisper API response received:', result);
            console.log('📝 Transcription text:', result.text);
            return result.text;
            
        } catch (error) {
            console.error('❌ Whisper API error:', error);
            this.showTemporaryMessage(`Error: ${error.message}`);
            return null;
        }
    }
    
    addFinalTranscription(text) {
        console.log('📝 Adding transcription to UI:', text);
        const timestamp = new Date().toLocaleTimeString();
        this.transcriptionHistory.push({
            text: text,
            timestamp: timestamp,
            type: 'user',
            isNew: true
        });
        
        // Keep only the last N items
        if (this.transcriptionHistory.length > this.maxHistoryItems) {
            this.transcriptionHistory.shift();
        }
        
        console.log('📝 Transcription history length:', this.transcriptionHistory.length);
        this.updateTranscriptionDisplay();
        console.log('💾 Transcription saved and displayed:', text);
        
        // Mark as not new after animation
        setTimeout(() => {
            const lastItem = this.transcriptionHistory[this.transcriptionHistory.length - 1];
            if (lastItem) {
                lastItem.isNew = false;
                this.updateTranscriptionDisplay(); // Refresh to remove fade-in class
            }
        }, 500);
        
        // Process with AI
        this.processWithAI(text);
    }
    
    async processWithAI(userMessage) {
        if (this.isProcessingAI) {
            console.log('⚠️ AI processing already in progress, skipping...');
            return;
        }
        
        try {
            this.isProcessingAI = true;
            console.log('🤖 Processing message with AI:', userMessage);
            
            // Show AI processing indicator
            this.showAIProcessingIndicator();
            
            // Add user message to conversation history
            this.conversationHistory.push({
                role: 'user',
                content: userMessage
            });
            
            // Get AI response
            const aiResponse = await this.callOpenAIChatAPI();
            
            if (aiResponse) {
                // Add AI response to transcription history
                this.addAIResponse(aiResponse);
                
                // Convert to speech and play
                await this.speakResponse(aiResponse);
            }
            
        } catch (error) {
            console.error('❌ Error processing with AI:', error);
            this.showTemporaryMessage(`AI Error: ${error.message}`);
        } finally {
            this.isProcessingAI = false;
            this.hideAIProcessingIndicator();
        }
    }
    
    async callOpenAIChatAPI() {
        console.log('🤖 Calling OpenAI Chat API...');
        
        try {
            const apiKey = window.electronAPI?.getOpenAIApiKey();
            if (!apiKey) {
                throw new Error('OpenAI API key not found');
            }
            
            // Prepare messages with system prompt
            const messages = [
                {
                    role: 'system',
                    content: 'You are Friday, an AI assistant. Be helpful, concise, and conversational. Keep responses brief and natural for voice interaction.'
                },
                ...this.conversationHistory.slice(-8) // Keep last 8 messages for context
            ];
            
            console.log('📤 Sending chat request to OpenAI...');
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: messages,
                    max_tokens: 150,
                    temperature: 0.7
                })
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Chat API error:', response.status, errorText);
                throw new Error(`Chat API error: ${response.status}`);
            }
            
            const result = await response.json();
            const aiMessage = result.choices[0].message.content;
            
            // Add AI response to conversation history
            this.conversationHistory.push({
                role: 'assistant',
                content: aiMessage
            });
            
            // Keep conversation history manageable
            if (this.conversationHistory.length > this.maxConversationItems) {
                this.conversationHistory = this.conversationHistory.slice(-this.maxConversationItems);
            }
            
            console.log('✅ AI response received:', aiMessage);
            return aiMessage;
            
        } catch (error) {
            console.error('❌ Chat API error:', error);
            throw error;
        }
    }
    
    async speakResponse(text) {
        if (this.isPlayingTTS) {
            console.log('⚠️ TTS already playing, skipping...');
            return;
        }
        
        try {
            this.isPlayingTTS = true;
            console.log('🔊 Converting text to speech:', text);
            
            const apiKey = window.electronAPI?.getOpenAIApiKey();
            if (!apiKey) {
                throw new Error('OpenAI API key not found');
            }
            
            console.log('📤 Sending TTS request to OpenAI...');
            const response = await fetch('https://api.openai.com/v1/audio/speech', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'tts-1',
                    input: text,
                    voice: 'alloy',
                    response_format: 'mp3'
                })
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ TTS API error:', response.status, errorText);
                throw new Error(`TTS API error: ${response.status}`);
            }
            
            // Convert response to audio blob
            const audioBlob = await response.blob();
            const audioUrl = URL.createObjectURL(audioBlob);
            
            // Play the audio
            const audio = new Audio(audioUrl);
            
            audio.onloadeddata = () => {
                console.log('🔊 Playing AI response...');
                audio.play();
            };
            
            audio.onended = () => {
                console.log('✅ TTS playback finished');
                URL.revokeObjectURL(audioUrl);
                this.isPlayingTTS = false;
            };
            
            audio.onerror = (error) => {
                console.error('❌ Audio playback error:', error);
                URL.revokeObjectURL(audioUrl);
                this.isPlayingTTS = false;
            };
            
        } catch (error) {
            console.error('❌ TTS error:', error);
            this.showTemporaryMessage(`TTS Error: ${error.message}`);
            this.isPlayingTTS = false;
        }
    }
    
    addAIResponse(text) {
        console.log('🤖 Adding AI response to UI:', text);
        const timestamp = new Date().toLocaleTimeString();
        this.transcriptionHistory.push({
            text: text,
            timestamp: timestamp,
            type: 'ai',
            isNew: true
        });
        
        // Keep only the last N items
        if (this.transcriptionHistory.length > this.maxHistoryItems) {
            this.transcriptionHistory.shift();
        }
        
        this.updateTranscriptionDisplay();
        
        // Mark as not new after animation
        setTimeout(() => {
            const lastItem = this.transcriptionHistory[this.transcriptionHistory.length - 1];
            if (lastItem) {
                lastItem.isNew = false;
                this.updateTranscriptionDisplay();
            }
        }, 500);
    }
    
    showAIProcessingIndicator() {
        if (this.transcriptionText) {
            const processingDiv = document.createElement('div');
            processingDiv.id = 'ai-processing';
            processingDiv.className = 'ai-processing-indicator';
            processingDiv.innerHTML = `
                <div class="ai-processing-dot"></div>
                <span>Friday is thinking...</span>
            `;
            this.transcriptionText.appendChild(processingDiv);
        }
    }
    
    hideAIProcessingIndicator() {
        const processingDiv = document.getElementById('ai-processing');
        if (processingDiv) {
            processingDiv.remove();
        }
    }
    
    showLoader() {
        if (this.loader) {
            this.loader.style.display = 'block';
        }
    }
    
    hideLoader() {
        if (this.loader) {
            this.loader.style.display = 'none';
        }
    }
    
    updateTranscriptionDisplay() {
        if (!this.transcriptionText) {
            console.log('❌ Transcription text element not found');
            return;
        }
        
        let displayText = '';
        
        if (this.transcriptionHistory.length === 0) {
            displayText = ''; // Empty when no transcriptions
        } else {
            // Show transcription history
            this.transcriptionHistory.forEach(item => {
                const animationClass = item.isNew ? ' fade-in' : '';
                const typeClass = item.type === 'ai' ? ' ai-message' : ' user-message';
                const prefix = item.type === 'ai' ? '🤖 Friday:' : '👤 You:';
                
                displayText += `<div class="transcription-item${animationClass}${typeClass}">
                    <span class="timestamp">[${item.timestamp}]</span>
                    <span class="message-prefix">${prefix}</span>
                    <span class="text">${item.text}</span>
                </div>`;
            });
        }
        
        this.transcriptionText.innerHTML = displayText;
        console.log(`📝 Updated transcription display with ${this.transcriptionHistory.length} items`);
        
        // Scroll to bottom if there are multiple items
        if (this.transcriptionHistory.length > 2) {
            setTimeout(() => {
                this.transcriptionText.scrollTop = this.transcriptionText.scrollHeight;
            }, 100);
        }
    }
    
    startVisualization() {
        console.log('🎨 Starting radar visualizer...');
        this.animate();
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        this.drawVisualizer();
    }
    
    drawVisualizer() {
        if (!this.ctx || !this.canvas) return;
        
        // Modern gradient background with subtle animation
        const time = Date.now() * 0.001;
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2, 0,
            this.canvas.width / 2, this.canvas.height / 2, Math.max(this.canvas.width, this.canvas.height)
        );
        gradient.addColorStop(0, `rgba(5, 5, 15, ${0.95 + Math.sin(time * 0.5) * 0.05})`);
        gradient.addColorStop(0.5, `rgba(10, 10, 25, ${0.98 + Math.sin(time * 0.3) * 0.02})`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 1)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const maxRadius = Math.min(centerX, centerY) - 50;
        
        // Update audio data
        this.updateAudioData();
        
        // Draw modern visualizer components
        this.drawModernWaveform(centerX, centerY, maxRadius);
        this.drawSpectralRings(centerX, centerY, maxRadius);
        this.drawModernCentralCore(centerX, centerY);
        this.drawModernStateIndicators(centerX, centerY, maxRadius);
        this.drawParticleEffects(centerX, centerY, maxRadius);
    }
    
    updateAudioData() {
        if (!this.analyser || !this.dataArray) return;
        
        // Get frequency and waveform data
        this.analyser.getByteFrequencyData(this.dataArray);
        this.analyser.getByteTimeDomainData(this.waveformData);
        
        // Calculate average amplitude for pulse effect
        let sum = 0;
        for (let i = 0; i < this.dataArray.length; i++) {
            sum += this.dataArray[i];
        }
        this.audioLevel = sum / this.dataArray.length;
        this.pulseIntensity = this.audioLevel / 255;
        
        // Update rotation
        this.rotationAngle += 0.005 + (this.pulseIntensity * 0.02);
    }
    
    drawModernWaveform(centerX, centerY, maxRadius) {
        if (!this.waveformData) return;
        
        const waveRadius = maxRadius * 0.5;
        const points = 256; // Higher resolution for smoother curves
        const time = Date.now() * 0.001;
        
        // Create gradient for the waveform
        const gradient = this.ctx.createLinearGradient(
            centerX - waveRadius, centerY - waveRadius,
            centerX + waveRadius, centerY + waveRadius
        );
        gradient.addColorStop(0, `rgba(0, 255, 255, ${0.8 + this.pulseIntensity * 0.2})`);
        gradient.addColorStop(0.5, `rgba(100, 200, 255, ${0.6 + this.pulseIntensity * 0.4})`);
        gradient.addColorStop(1, `rgba(200, 100, 255, ${0.4 + this.pulseIntensity * 0.6})`);
        
        // Draw multiple layered waveforms for depth
        for (let layer = 0; layer < 3; layer++) {
            this.ctx.beginPath();
            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = 3 - layer;
            this.ctx.shadowBlur = 10 + layer * 5;
            this.ctx.shadowColor = `rgba(0, 255, 255, ${0.3 + layer * 0.1})`;
            
            const layerRadius = waveRadius * (1 - layer * 0.1);
            const rotationOffset = this.rotationAngle + layer * 0.2;
            
            for (let i = 0; i < points; i++) {
                const angle = (i / points) * Math.PI * 2 + rotationOffset;
                const waveIndex = Math.floor((i / points) * this.waveformData.length);
                const amplitude = (this.waveformData[waveIndex] - 128) / 128;
                
                // Add some smoothing and enhancement
                const smoothedAmplitude = amplitude * (1 + Math.sin(time + i * 0.1) * 0.2);
                const radius = layerRadius + smoothedAmplitude * (40 - layer * 10);
                
                const x = centerX + Math.cos(angle) * radius;
                const y = centerY + Math.sin(angle) * radius;
                
                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }
            
            this.ctx.closePath();
            this.ctx.stroke();
            this.ctx.shadowBlur = 0; // Reset shadow
        }
    }
    
    drawSpectralRings(centerX, centerY, maxRadius) {
        if (!this.dataArray) return;
        
        const ringCount = 8;
        const time = Date.now() * 0.001;
        
        for (let ring = 0; ring < ringCount; ring++) {
            const baseRadius = (maxRadius / ringCount) * (ring + 1) * 0.8;
            const segments = 64 + ring * 16; // Higher resolution for smoother appearance
            
            // Create ring-specific gradient
            const ringGradient = this.ctx.createRadialGradient(
                centerX, centerY, baseRadius * 0.8,
                centerX, centerY, baseRadius * 1.2
            );
            
            // Frequency-based colors with modern palette
            let primaryColor, secondaryColor;
            if (ring < 2) {
                primaryColor = [255, 80, 120]; // Modern red-pink
                secondaryColor = [255, 120, 80];
            } else if (ring < 5) {
                primaryColor = [80, 200, 255]; // Modern cyan-blue
                secondaryColor = [120, 255, 200];
            } else {
                primaryColor = [200, 120, 255]; // Modern purple
                secondaryColor = [255, 120, 200];
            }
            
            for (let i = 0; i < segments; i++) {
                const angle = (i / segments) * Math.PI * 2 + this.rotationAngle * (0.5 + ring * 0.1);
                
                // Get frequency data with better distribution
                const freqIndex = Math.floor((i / segments) * this.dataArray.length * 0.8);
                const amplitude = this.dataArray[freqIndex] / 255;
                
                if (amplitude > 0.05) {
                    // Modern bar visualization with glow effects
                    const barLength = amplitude * (30 + ring * 5);
                    const innerRadius = baseRadius - barLength * 0.3;
                    const outerRadius = baseRadius + barLength * 0.7;
                    
                    // Dynamic color mixing
                    const mixRatio = Math.sin(time + i * 0.1) * 0.5 + 0.5;
                    const r = primaryColor[0] * (1 - mixRatio) + secondaryColor[0] * mixRatio;
                    const g = primaryColor[1] * (1 - mixRatio) + secondaryColor[1] * mixRatio;
                    const b = primaryColor[2] * (1 - mixRatio) + secondaryColor[2] * mixRatio;
                    
                    const alpha = amplitude * (0.7 + Math.sin(time * 2 + i * 0.05) * 0.3);
                    
                    // Draw with glow effect
                    this.ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
                    this.ctx.lineWidth = 2 + amplitude * 2;
                    this.ctx.shadowBlur = 8 + amplitude * 12;
                    this.ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${alpha * 0.8})`;
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(
                        centerX + Math.cos(angle) * innerRadius,
                        centerY + Math.sin(angle) * innerRadius
                    );
                    this.ctx.lineTo(
                        centerX + Math.cos(angle) * outerRadius,
                        centerY + Math.sin(angle) * outerRadius
                    );
                    this.ctx.stroke();
                    
                                    // Add particle-like dots at the tips for extra flair
                if (amplitude > 0.3) {
                    const dotRadius = Math.max(0.5, 2 + amplitude * 3);
                    this.ctx.shadowBlur = 15;
                    this.ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
                    this.ctx.beginPath();
                    this.ctx.arc(
                        centerX + Math.cos(angle) * outerRadius,
                        centerY + Math.sin(angle) * outerRadius,
                        dotRadius, 0, Math.PI * 2
                    );
                    this.ctx.fill();
                }
                    
                    this.ctx.shadowBlur = 0; // Reset shadow
                }
            }
        }
    }
    
    drawModernCentralCore(centerX, centerY) {
        const time = Date.now() * 0.001;
        const baseRadius = 25;
        const pulseRadius = baseRadius + this.pulseIntensity * 40;
        
        // Create radial gradient for the core
        const coreGradient = this.ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, pulseRadius
        );
        coreGradient.addColorStop(0, `rgba(255, 255, 255, ${0.9 + this.pulseIntensity * 0.1})`);
        coreGradient.addColorStop(0.3, `rgba(100, 200, 255, ${0.7 + this.pulseIntensity * 0.3})`);
        coreGradient.addColorStop(0.7, `rgba(0, 150, 255, ${0.4 + this.pulseIntensity * 0.4})`);
        coreGradient.addColorStop(1, `rgba(0, 100, 200, ${0.1 + this.pulseIntensity * 0.2})`);
        
        // Outer energy ring with rotation
        this.ctx.save();
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate(time * 0.5);
        
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const ringRadius = pulseRadius * 1.2;
            const dotSize = Math.max(1, 3 + this.pulseIntensity * 4);
            
            this.ctx.beginPath();
            this.ctx.fillStyle = `rgba(0, 200, 255, ${0.6 + Math.sin(time * 3 + i) * 0.4})`;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = 'rgba(0, 200, 255, 0.8)';
            this.ctx.arc(
                Math.cos(angle) * ringRadius,
                Math.sin(angle) * ringRadius,
                dotSize, 0, Math.PI * 2
            );
            this.ctx.fill();
        }
        this.ctx.restore();
        
        // Main pulsing core
        this.ctx.beginPath();
        this.ctx.fillStyle = coreGradient;
        this.ctx.shadowBlur = 20 + this.pulseIntensity * 20;
        this.ctx.shadowColor = 'rgba(100, 200, 255, 0.8)';
        this.ctx.arc(centerX, centerY, pulseRadius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Inner bright core
        this.ctx.beginPath();
        this.ctx.fillStyle = `rgba(255, 255, 255, ${0.8 + this.pulseIntensity * 0.2})`;
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
        this.ctx.arc(centerX, centerY, baseRadius * 0.6, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.shadowBlur = 0; // Reset shadow
    }
    
    drawModernStateIndicators(centerX, centerY, maxRadius) {
        const time = Date.now() * 0.001;
        
        if (this.isRecording) {
            // Modern recording indicator with neon glow
            this.ctx.save();
            
            // Outer pulsing ring
            const recordingPulse = Math.sin(time * 4) * 0.3 + 0.7;
            this.ctx.beginPath();
            this.ctx.strokeStyle = `rgba(255, 50, 100, ${0.8 * recordingPulse})`;
            this.ctx.lineWidth = 6;
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = 'rgba(255, 50, 100, 0.8)';
            this.ctx.setLineDash([15, 10]);
            this.ctx.lineDashOffset = time * 50;
            this.ctx.arc(centerX, centerY, maxRadius * 0.95, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
            
            // Recording symbol (modern REC indicator)
            this.ctx.fillStyle = `rgba(255, 50, 100, ${0.9 + Math.sin(time * 6) * 0.1})`;
            this.ctx.shadowBlur = 15;
            this.ctx.font = 'bold 16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('REC', centerX, centerY - maxRadius * 0.75);
            
            this.ctx.restore();
        }
        
        if (this.isTranscribing) {
            // Modern transcription indicator with flowing particles
            for (let i = 0; i < 12; i++) {
                const angle = (i / 12) * Math.PI * 2 + time * 2;
                const radius = maxRadius * 0.85;
                const wave = Math.sin(time * 3 + i * 0.5) * 0.5 + 0.5;
                
                this.ctx.beginPath();
                this.ctx.fillStyle = `rgba(255, 200, 50, ${0.7 + wave * 0.3})`;
                this.ctx.shadowBlur = 12;
                this.ctx.shadowColor = 'rgba(255, 200, 50, 0.6)';
                const waveRadius = Math.max(1, 4 + wave * 3);
                this.ctx.arc(
                    centerX + Math.cos(angle) * radius,
                    centerY + Math.sin(angle) * radius,
                    waveRadius, 0, Math.PI * 2
                );
                this.ctx.fill();
                this.ctx.shadowBlur = 0;
            }
        }
        
        if (this.isProcessingAI) {
            // Modern AI processing with neural network effect
            const nodeCount = 16;
            for (let i = 0; i < nodeCount; i++) {
                const angle = (i / nodeCount) * Math.PI * 2 + time;
                const radius = maxRadius * 0.75;
                const pulse = Math.sin(time * 2 + i * 0.3) * 0.4 + 0.6;
                
                // Neural nodes
                const nodeRadius = Math.max(1, 3 + pulse * 2);
                this.ctx.beginPath();
                this.ctx.fillStyle = `rgba(150, 100, 255, ${pulse})`;
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = 'rgba(150, 100, 255, 0.8)';
                this.ctx.arc(
                    centerX + Math.cos(angle) * radius,
                    centerY + Math.sin(angle) * radius,
                    nodeRadius, 0, Math.PI * 2
                );
                this.ctx.fill();
                
                // Connection lines between nodes
                if (i < nodeCount - 1) {
                    const nextAngle = ((i + 1) / nodeCount) * Math.PI * 2 + time;
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(150, 100, 255, ${pulse * 0.3})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.moveTo(
                        centerX + Math.cos(angle) * radius,
                        centerY + Math.sin(angle) * radius
                    );
                    this.ctx.lineTo(
                        centerX + Math.cos(nextAngle) * radius,
                        centerY + Math.sin(nextAngle) * radius
                    );
                    this.ctx.stroke();
                }
                this.ctx.shadowBlur = 0;
            }
        }
        
        if (this.isPlayingTTS) {
            // Modern TTS indicator with sound wave visualization
            const waveCount = 5;
            for (let wave = 0; wave < waveCount; wave++) {
                const waveRadius = maxRadius * (0.3 + wave * 0.1);
                const waveIntensity = Math.sin(time * 4 + wave * 0.8) * 0.4 + 0.6;
                
                this.ctx.beginPath();
                this.ctx.strokeStyle = `rgba(100, 255, 150, ${waveIntensity * 0.8})`;
                this.ctx.lineWidth = 3 + waveIntensity * 2;
                this.ctx.shadowBlur = 8;
                this.ctx.shadowColor = 'rgba(100, 255, 150, 0.6)';
                this.ctx.arc(centerX, centerY, waveRadius * waveIntensity, 0, Math.PI * 2);
                this.ctx.stroke();
                this.ctx.shadowBlur = 0;
            }
            
            // Sound wave particles
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2 + time * 3;
                const radius = maxRadius * 0.5;
                const bounce = Math.sin(time * 5 + i) * 10;
                
                this.ctx.beginPath();
                this.ctx.fillStyle = `rgba(100, 255, 150, ${0.8 + Math.sin(time * 4 + i) * 0.2})`;
                this.ctx.arc(
                    centerX + Math.cos(angle) * (radius + bounce),
                    centerY + Math.sin(angle) * (radius + bounce),
                    Math.max(1, 3), 0, Math.PI * 2
                );
                this.ctx.fill();
            }
        }
    }
    
    drawParticleEffects(centerX, centerY, maxRadius) {
        if (!this.dataArray) return;
        
        const time = Date.now() * 0.001;
        const particleCount = Math.floor(this.pulseIntensity * 20) + 5;
        
        // Ambient floating particles
        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2 + time * 0.2;
            const distance = maxRadius * 1.1 + Math.sin(time + i) * 20;
            
            // Ensure size is always positive
            const size = Math.max(0.5, 1 + Math.sin(time * 2 + i) * 1.5);
            
            // Ensure alpha is within valid range
            const alpha = Math.max(0.1, Math.min(1, 0.3 + Math.sin(time + i * 0.5) * 0.2));
            
            // Only draw if size is positive and reasonable
            if (size > 0 && size < 10) {
                this.ctx.beginPath();
                this.ctx.fillStyle = `rgba(100, 200, 255, ${alpha})`;
                this.ctx.shadowBlur = 5;
                this.ctx.shadowColor = 'rgba(100, 200, 255, 0.5)';
                this.ctx.arc(
                    centerX + Math.cos(angle) * distance,
                    centerY + Math.sin(angle) * distance,
                    size, 0, Math.PI * 2
                );
                this.ctx.fill();
                this.ctx.shadowBlur = 0;
            }
        }
    }
    
    resetSystem() {
        console.log('🔄 Resetting system...');
        
        try {
            // Stop recording
            if (this.mediaRecorder && this.isRecording) {
                this.mediaRecorder.stop();
                this.isRecording = false;
            }
            
            // Stop audio stream
            if (this.audioStream) {
                this.audioStream.getTracks().forEach(track => track.stop());
            }
            
            // Stop visualization
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
            }
            
            // Reset state
            this.spacePressed = false;
            this.isLongPress = false;
            this.audioChunks = [];
            this.audioLevel = 0;
            this.pulseIntensity = 0;
            this.rotationAngle = 0;
            this.isProcessingAI = false;
            this.isPlayingTTS = false;
            
            // Clear transcription and conversation
            this.transcriptionHistory = [];
            this.conversationHistory = [];
            this.hideLoader();
            this.hideAIProcessingIndicator();
            this.updateTranscriptionDisplay();
            
            // Hide reset button
            if (this.resetButton) {
                this.resetButton.style.display = 'none';
            }
            
            console.log('✅ System reset complete');
            
            // Restart after a delay
            setTimeout(() => {
                this.startAudioSystem();
            }, 1000);
            
        } catch (error) {
            console.error('❌ Error resetting system:', error);
        }
    }
    

    
    initializeElements() {
        console.log('🔧 Initializing DOM elements...');
        
        this.canvas = document.getElementById('visualizer');
        this.ctx = this.canvas.getContext('2d');
        
        this.transcriptionContainer = document.getElementById('transcription-container');
        this.transcriptionText = document.getElementById('transcriptionText');
        this.loader = document.getElementById('loader');
        this.resetButton = document.getElementById('resetButton');
        
        // Set canvas size
        this.resizeCanvas();
        
        console.log('✅ DOM elements initialized');
    }
    
    setupEventListeners() {
        console.log('🔧 Setting up event listeners...');
        
        // Canvas resize
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Space bar for recording
        document.addEventListener('keydown', (event) => this.handleSpaceKeyDown(event));
        document.addEventListener('keyup', (event) => this.handleSpaceKeyUp(event));
        
        // Reset button
        if (this.resetButton) {
            this.resetButton.addEventListener('click', () => this.resetSystem());
        }
        
        console.log('✅ Event listeners set up');
    }
    
    resizeCanvas() {
        if (this.canvas) {
            this.canvas.width = this.canvas.offsetWidth;
            this.canvas.height = this.canvas.offsetHeight;
            console.log(`📐 Canvas resized to: ${this.canvas.width}x${this.canvas.height}`);
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DOM Content Loaded, checking browser compatibility...');
    
    // Check for required APIs
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error('❌ MediaDevices API not supported');
        return;
    }
    
    if (!window.AudioContext && !window.webkitAudioContext) {
        console.error('❌ Web Audio API not supported');
        return;
    }
    
    console.log('✅ Browser compatibility check passed');
    console.log('🎨 Creating Space-Triggered Voice Listener instance...');
    
    // Create voice listener instance
    window.voiceListener = new SpaceTriggeredVoiceListener();
    
    console.log('✨ Space-Triggered Voice Listener with Enhanced Visualization is ready! 🎵');
});

