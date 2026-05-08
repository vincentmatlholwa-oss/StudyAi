// StudyAI - AI Study Assistant
const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const voiceBtn = document.getElementById('voiceBtn');
const subjectSelect = document.getElementById('subjectSelect');

let isVoiceMode = false;
let recognition, synthesis;

// Initialize Speech APIs
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-ZA';
}

if ('speechSynthesis' in window) {
    synthesis = window.speechSynthesis;
}

// AI Responses Database
const aiResponses = {
    math: [
        "🧮 **Math Helper**: For algebra, remember PEMDAS (Parentheses, Exponents, Multiplication/Division, Addition/Subtraction). What's your specific equation?",
        "📐 **Geometry**: Use SOH-CAH-TOA for trigonometry. Sin = Opposite/Hypotenuse. Need triangle help?",
        "🔢 **Calculus**: Derivative of x² is 2x. Integral of 2x is x². Practice limits first!"
    ],
    science: [
        "🧪 **Physics**: F=ma (Force = mass × acceleration). Newton's 2nd Law. What's your mechanics question?",
        "🔬 **Chemistry**: Periodic table - Group 1 = Alkali metals (highly reactive). Need balancing equations?",
        "🌱 **Biology**: Photosynthesis: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. Cell structure?"
    ],
    exam: [
        "📝 **Exam Prep**: Practice past papers! Focus on multiple choice first. Time yourself. Need specific topics?",
        "⏰ **Study Tip**: Pomodoro - 25 min study, 5 min break. Review weak areas daily.",
        "🎯 **Nationals**: Master 70% syllabus = pass. 85%+ = distinction. What's your target grade?"
    ],
    quiz: "🔥 **Quiz Mode**: 10 questions on [subject]. Ready? Q1: What's Newton's 1st Law?"
};

// Add message to chat
function addMessage(text, isUser = false) {
    const div = document.createElement('div');
    div.className = `mb-6 flex ${isUser ? 'justify-end' : 'justify-start'}`;
    div.innerHTML = `
        <div class="max-w-xs lg:max-w-md p-4 rounded-3xl glass ${isUser ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' : 'bg-gray-900/30 text-purple-200'}">
            ${marked.parse(text)}
        </div>
    `;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    chatMessages.querySelector('.text-center')?.remove();
}

// Send message
function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;

    addMessage(message, true);
    messageInput.value = '';

    // AI Response
    setTimeout(() => {
        const subject = subjectSelect.value.toLowerCase();
        let response = aiResponses.default || "I'm analyzing your question...";

        if (message.toLowerCase().includes('quiz') || message.toLowerCase().includes('test')) {
            response = aiResponses.quiz;
        } else if (message.toLowerCase().includes('exam') || message.toLowerCase().includes('test')) {
            response = aiResponses.exam[Math.floor(Math.random() * aiResponses.exam.length)];
        } else if (subject.includes('math')) {
            response = aiResponses.math[Math.floor(Math.random() * aiResponses.math.length)];
        } else if (subject.includes('science') || subject.includes('phys')) {
            response = aiResponses.science[Math.floor(Math.random() * aiResponses.science.length)];
        }

        addMessage(response);
        speak(response);
    }, 1200);
}

// Voice Mode
voiceBtn.addEventListener('click', () => {
    if (!recognition) {
        addMessage("❌ Voice not supported in this browser. Use Chrome.");
        return;
    }

    if (isVoiceMode) {
        recognition.stop();
        voiceBtn.innerHTML = '<i class="fas fa-microphone text-purple-400 text-xl"></i>';
        isVoiceMode = false;
    } else {
        recognition.start();
        voiceBtn.innerHTML = '<i class="fas fa-stop text-red-400 text-xl"></i>';
        voiceBtn.classList.add('pulse');
        isVoiceMode = true;
    }
});

recognition?.addEventListener('result', (e) => {
    const transcript = e.results[0][0].transcript;
    messageInput.value = transcript;
    sendMessage();
    voiceBtn.innerHTML = '<i class="fas fa-microphone text-purple-400 text-xl"></i>';
    voiceBtn.classList.remove('pulse');
    isVoiceMode = false;
});

recognition?.addEventListener('end', () => {
    voiceBtn.innerHTML = '<i class="fas fa-microphone text-purple-400 text-xl"></i>';
    voiceBtn.classList.remove('pulse');
    isVoiceMode = false;
});

// Text-to-Speech
function speak(text) {
    if (synthesis) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        utterance.lang = 'en-ZA';
        synthesis.speak(utterance);
    }
}

// Quick Actions
function generateQuiz() {
    const subject = subjectSelect.value;
    addMessage(`🎯 **Quiz Generated**: 10 questions on ${subject} coming up!\n\nQ1: What is the derivative of x²?\nA) 2x\nB) x²\nC) 2\n\nType your answer!`);
}

function startExamMode() {
    addMessage("⏰ **Exam Mode**: 30 minutes timer started! First question:\n\n**Physics**: F=ma. Calculate force if m=5kg, a=2m/s².\n\nAnswer: ______");
}

function researchTopic() {
    const subject = subjectSelect.value;
    addMessage(`🔬 **Research**: Key concepts in ${subject}:\n\n1. **Core Formulas**\n2. **Past Exam Trends**\n3. **Study Resources**\n\nNeed specific topic?`);
}

// Event Listeners
sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Welcome message
setTimeout(() => {
    addMessage("👋 **StudyAI**: Hi! I'm your AI study assistant. Select a subject and ask anything - homework, quizzes, exam prep, or research. Say 'voice mode' to activate speech!");
}, 1000);

// Subject change
subjectSelect.addEventListener('change', () => {
    addMessage(`📚 Switched to **${subjectSelect.value}**. Ready to help!`);
});