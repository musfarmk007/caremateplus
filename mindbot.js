// MindBot AI Assistant for CareMate+ - FIXED VERSION

// Global MindBot instance
let mindBot = null;

// Initialize MindBot when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded - Initializing MindBot...');
    initializeMindBot();
});

// Also initialize if DOM is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeMindBot);
} else {
    initializeMindBot();
}

function initializeMindBot() {
    console.log('=== MINDOT INITIALIZATION STARTED ===');
    
    // Check if required elements exist
    const messagesContainer = document.getElementById('mindbot-messages');
    const inputField = document.getElementById('mindbot-input');
    const sendButton = document.getElementById('mindbot-send');
    
    console.log('MindBot Elements Check:', {
        messagesContainer: !!messagesContainer,
        inputField: !!inputField,
        sendButton: !!sendButton
    });

    if (!messagesContainer || !inputField || !sendButton) {
        console.error('❌ MindBot: Required elements missing!');
        console.log('Available elements:', {
            mindbotMessages: document.getElementById('mindbot-messages'),
            mindbotInput: document.getElementById('mindbot-input'),
            mindbotSend: document.getElementById('mindbot-send'),
            mindbotPopup: document.getElementById('mindbot-popup'),
            mindbotFloat: document.getElementById('mindbot-float'),
            mindbotToggle: document.getElementById('mindbot-toggle'),
            mindbotClose: document.getElementById('mindbot-close')
        });
        return;
    }

    console.log('✅ All MindBot elements found!');

    // MindBot conversation logic
    class MindBot {
        constructor() {
            console.log('🔄 Creating new MindBot instance...');
            this.messages = JSON.parse(localStorage.getItem('caremate_mindbot_chat')) || [];
            this.isTyping = false;
            this.init();
        }
        
        init() {
            console.log('🚀 Initializing MindBot features...');
            this.bindEvents();
            this.loadChatHistory();
            
            // Add welcome message if this is a new chat
            if (this.messages.length === 0) {
                console.log('💬 Adding welcome message');
                this.addBotMessage("Hello! I'm MindBot, your wellness assistant. How are you feeling today?");
            } else {
                console.log(`📚 Loaded ${this.messages.length} previous messages`);
            }
            
            console.log('✅ MindBot initialized successfully!');
        }
        
        bindEvents() {
            console.log('🔗 Binding MindBot events...');
            
            const sendButton = document.getElementById('mindbot-send');
            const inputField = document.getElementById('mindbot-input');
            
            if (sendButton) {
                sendButton.addEventListener('click', () => this.sendMessage());
                console.log('✅ Send button event bound');
            } else {
                console.error('❌ Send button not found!');
            }
            
            if (inputField) {
                inputField.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.sendMessage();
                    }
                });
                console.log('✅ Input field event bound');
            } else {
                console.error('❌ Input field not found!');
            }
        }
        
        sendMessage() {
            console.log('📤 Send message called');
            const inputField = document.getElementById('mindbot-input');
            const message = inputField.value.trim();
            
            console.log('Message to send:', message);
            
            if (message && !this.isTyping) {
                // Add user message
                this.addUserMessage(message);
                inputField.value = '';
                
                // Process and generate bot response
                this.processUserMessage(message);
            } else if (this.isTyping) {
                console.log('⏳ Bot is currently typing, please wait...');
            } else if (!message) {
                console.log('❌ No message to send');
            }
        }
        
        addUserMessage(message) {
            console.log('👤 Adding user message:', message);
            this.addMessage(message, 'user');
        }
        
        addBotMessage(message) {
            console.log('🤖 Adding bot message:', message);
            this.addMessage(message, 'bot');
        }
        
        addMessage(message, sender) {
            const messageObj = {
                text: message,
                sender: sender,
                timestamp: new Date().toISOString()
            };
            
            this.messages.push(messageObj);
            this.saveChatHistory();
            this.displayMessage(messageObj);
            this.scrollToBottom();
        }
        
        displayMessage(messageObj) {
            const messagesContainer = document.getElementById('mindbot-messages');
            
            if (!messagesContainer) {
                console.error('❌ Messages container not found!');
                return;
            }
            
            const messageElement = document.createElement('div');
            messageElement.className = `message ${messageObj.sender}-message`;
            
            if (messageObj.sender === 'bot') {
                messageElement.innerHTML = `
                    <div class="message-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="message-content">
                        <p>${this.escapeHtml(messageObj.text)}</p>
                    </div>
                `;
            } else {
                messageElement.innerHTML = `
                    <div class="message-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="message-content">
                        <p>${this.escapeHtml(messageObj.text)}</p>
                    </div>
                `;
            }
            
            messagesContainer.appendChild(messageElement);
        }
        
        scrollToBottom() {
            const messagesContainer = document.getElementById('mindbot-messages');
            if (messagesContainer) {
                setTimeout(() => {
                    messagesContainer.scrollTop = messagesContainer.scrollHeight;
                }, 100);
            }
        }
        
        escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
        
        processUserMessage(message) {
            console.log('🔄 Processing user message:', message);
            this.isTyping = true;
            
            // Show typing indicator
            this.showTypingIndicator();
            
            // Simulate typing delay
            setTimeout(() => {
                this.hideTypingIndicator();
                const response = this.generateResponse(message);
                this.addBotMessage(response);
                this.isTyping = false;
                console.log('✅ Bot response sent:', response);
            }, 1000 + Math.random() * 1000);
        }
        
        showTypingIndicator() {
            const messagesContainer = document.getElementById('mindbot-messages');
            
            if (!messagesContainer) return;
            
            const typingElement = document.createElement('div');
            typingElement.className = 'message bot-message typing-indicator';
            typingElement.id = 'typing-indicator';
            typingElement.innerHTML = `
                <div class="message-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="message-content">
                    <div class="typing-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            `;
            
            messagesContainer.appendChild(typingElement);
            this.scrollToBottom();
        }
        
        hideTypingIndicator() {
            const typingIndicator = document.getElementById('typing-indicator');
            if (typingIndicator) {
                typingIndicator.remove();
            }
        }
        
        generateResponse(userMessage) {
            const lowerMessage = userMessage.toLowerCase();
            
            // Greeting patterns
            if (this.matchPattern(lowerMessage, ['hello', 'hi', 'hey', 'hola'])) {
                return "Hello there! How can I assist with your wellness journey today?";
            }
            
            // Feeling patterns
            if (this.matchPattern(lowerMessage, ['how are you', 'how do you do'])) {
                return "I'm just a bot, but I'm functioning well! How about you? How are you feeling today?";
            }
            
            // Mood-related patterns
            if (this.matchPattern(lowerMessage, ['sad', 'depressed', 'unhappy', 'down'])) {
                const responses = [
                    "I'm sorry to hear you're feeling down. Remember that it's okay to not be okay sometimes.",
                    "Thank you for sharing that with me. Difficult emotions are part of being human.",
                    "I hear you're having a tough time. Would you like to try a breathing exercise to help calm your mind?"
                ];
                return responses[Math.floor(Math.random() * responses.length)];
            }
            
            if (this.matchPattern(lowerMessage, ['anxious', 'nervous', 'worried', 'stressed'])) {
                return "Stress and anxiety are completely normal. Try the 4-7-8 breathing technique: breathe in for 4 seconds, hold for 7, exhale for 8. This can help calm your nervous system.";
            }
            
            if (this.matchPattern(lowerMessage, ['happy', 'good', 'great', 'awesome', 'excited'])) {
                return "That's wonderful to hear! Celebrating positive moments is important for mental wellness. What's contributing to your good mood today?";
            }
            
            if (this.matchPattern(lowerMessage, ['tired', 'exhausted', 'fatigued', 'sleepy'])) {
                return "Fatigue can affect both mental and physical health. Make sure you're getting enough quality sleep, staying hydrated, and taking breaks when needed.";
            }
            
            // Exercise patterns
            if (this.matchPattern(lowerMessage, ['exercise', 'workout', 'fitness', 'gym'])) {
                return "Regular exercise is fantastic for both physical and mental health! Even a 15-minute walk can boost your mood and energy levels.";
            }
            
            // Sleep patterns
            if (this.matchPattern(lowerMessage, ['sleep', 'insomnia', 'tired', 'rest'])) {
                return "Quality sleep is crucial for wellness. Adults typically need 7-9 hours per night. Try establishing a consistent bedtime routine.";
            }
            
            // Help patterns
            if (this.matchPattern(lowerMessage, ['help', 'support', 'advice', 'suggestion'])) {
                return "I'm here to support your wellness journey! You can track your mood, log physical activity, try breathing exercises, or watch educational videos.";
            }
            
            // Thank you patterns
            if (this.matchPattern(lowerMessage, ['thank', 'thanks', 'appreciate'])) {
                return "You're very welcome! I'm glad I could help. Remember to be kind to yourself today.";
            }
            
            // Goodbye patterns
            if (this.matchPattern(lowerMessage, ['bye', 'goodbye', 'see you', 'farewell'])) {
                return "Take care! Remember to check in with yourself regularly. I'm here whenever you need support.";
            }
            
            // Default response for unrecognized messages
            const defaultResponses = [
                "That's interesting. How does that make you feel?",
                "I understand. Could you tell me more about that?",
                "Thanks for sharing. How can I support you with this?",
                "I see. Remember that wellness is a journey, not a destination.",
                "That sounds important. What's one small step you could take toward feeling better?"
            ];
            
            return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
        }
        
        matchPattern(message, patterns) {
            return patterns.some(pattern => message.includes(pattern));
        }
        
        saveChatHistory() {
            // Keep only the last 50 messages to prevent storage overload
            if (this.messages.length > 50) {
                this.messages = this.messages.slice(-50);
            }
            
            try {
                localStorage.setItem('caremate_mindbot_chat', JSON.stringify(this.messages));
            } catch (error) {
                console.error('Error saving chat history:', error);
            }
        }
        
        loadChatHistory() {
            const messagesContainer = document.getElementById('mindbot-messages');
            
            if (!messagesContainer) {
                console.error('❌ Messages container not found for loading history!');
                return;
            }
            
            // Clear existing messages
            messagesContainer.innerHTML = '';
            
            // Display all saved messages
            this.messages.forEach(message => {
                this.displayMessage(message);
            });
            
            this.scrollToBottom();
        }
    }

    // Create global MindBot instance
    try {
        mindBot = new MindBot();
        window.mindBot = mindBot;
        console.log('🎉 MindBot initialized successfully!');
    } catch (error) {
        console.error('❌ Error initializing MindBot:', error);
    }
}

console.log('📄 MindBot script loaded successfully');

// Export for global access
window.initializeMindBot = initializeMindBot;