// State Management
let currentScreen = 'home';
let currentSubject = 'informatika';
let currentLevel = 'seleksi';
let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let timerInterval;
let timerSeconds = 0;

// API Key Groq
const GROQ_API_KEY = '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';

// Bank Soal
const questionBank = {
    informatics: {
        seleksi: [
            {
                question: 'Manakah yang BUKAN tipe data primitif di Java?',
                options: ['int', 'boolean', 'String', 'char'],
                correct: 2,
                explanation: 'String bukan tipe data primitif di Java. String adalah class.'
            },
            {
                question: 'Apa output dari: System.out.println(10 / 3);',
                options: ['3.333', '3', '3.0', 'Error'],
                correct: 1,
                explanation: 'Dalam Java, pembagian integer menghasilkan integer. 10/3 = 3.'
            }
        ],
        kecamatan: [
            {
                question: 'Kompleksitas algoritma bubble sort adalah...',
                options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
                correct: 2,
                explanation: 'Bubble sort memiliki kompleksitas O(n²) pada kasus terburuk.'
            }
        ],
        provinsi: [
            {
                question: 'Dalam struktur data stack, operasi LIFO berarti...',
                options: ['Last In First Out', 'Last In Fast Out', 'Low Input Fast Output', 'Linear Input Output'],
                correct: 0,
                explanation: 'LIFO = Last In First Out, elemen terakhir masuk adalah pertama keluar.'
            }
        ],
        nasional: [
            {
                question: 'Manakah algoritma yang menggunakan pendekatan divide and conquer?',
                options: ['Bubble Sort', 'Selection Sort', 'Merge Sort', 'Insertion Sort'],
                correct: 2,
                explanation: 'Merge Sort menggunakan pendekatan divide and conquer dengan memecah array menjadi bagian kecil.'
            }
        ]
    },
    biology: {
        seleksi: [
            {
                question: 'Organel sel yang berfungsi sebagai tempat respirasi seluler adalah...',
                options: ['Nukleus', 'Mitokondria', 'Ribosom', 'Lisosom'],
                correct: 1,
                explanation: 'Mitokondria adalah tempat respirasi seluler untuk menghasilkan energi.'
            }
        ],
        kecamatan: [
            {
                question: 'Fotosintesis pada tumbuhan terjadi di...',
                options: ['Akar', 'Batang', 'Daun', 'Bunga'],
                correct: 2,
                explanation: 'Fotosintesis terjadi di daun, tepatnya di kloroplas.'
            }
        ],
        provinsi: [
            {
                question: 'Hormon yang mengatur kadar gula darah adalah...',
                options: ['Adrenalin', 'Insulin', 'Estrogen', 'Testosteron'],
                correct: 1,
                explanation: 'Insulin mengatur kadar gula darah dengan memfasilitasi masuknya glukosa ke sel.'
            }
        ],
        nasional: [
            {
                question: 'Proses pembelahan sel yang menghasilkan 4 sel anak dengan kromosom haploid adalah...',
                options: ['Mitosis', 'Meiosis', 'Amitosis', 'Fragmentasi'],
                correct: 1,
                explanation: 'Meiosis menghasilkan 4 sel anak dengan kromosom haploid (n).'
            }
        ]
    }
};

// Navigation Functions
function showSubjects(subject) {
    currentSubject = subject;
    document.getElementById('subject-title').textContent = 
        subject === 'informatika' ? 'Informatika' : 'Biologi';
    showScreen('subjects');
}

function startQuiz(level) {
    currentLevel = level;
    const subjectData = currentSubject === 'informatika' ? questionBank.informatics : questionBank.biology;
    currentQuestions = subjectData[level] || subjectData.seleksi;
    currentQuestionIndex = 0;
    score = 0;
    
    document.getElementById('total-questions').textContent = currentQuestions.length;
    startTimer();
    loadQuestion();
    showScreen('quiz');
}

function loadQuestion() {
    const q = currentQuestions[currentQuestionIndex];
    document.getElementById('question-text').textContent = q.question;
    document.getElementById('current-question').textContent = currentQuestionIndex + 1;
    
    const optionsHtml = q.options.map((opt, idx) => 
        `<div class="option" onclick="selectOption(${idx})" id="opt-${idx}">${opt}</div>`
    ).join('');
    
    document.getElementById('options').innerHTML = optionsHtml;
    document.getElementById('next-btn').disabled = true;
}

function selectOption(index) {
    const q = currentQuestions[currentQuestionIndex];
    document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
    document.getElementById(`opt-${index}`).classList.add('selected');
    
    if (index === q.correct) {
        score++;
    }
    
    document.getElementById('next-btn').disabled = false;
}

function nextQuestion() {
    if (currentQuestionIndex < currentQuestions.length - 1) {
        currentQuestionIndex++;
        loadQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    clearInterval(timerInterval);
    const percentage = Math.round((score / currentQuestions.length) * 100);
    alert(`Quiz Selesai!\nSkor: ${score}/${currentQuestions.length}\nNilai: ${percentage}%`);
    saveHistory(percentage);
    showScreen('home');
}

function startTimer() {
    timerSeconds = 0;
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    timerSeconds++;
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    document.getElementById('timer').textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function saveHistory(score) {
    const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    history.unshift({
        subject: currentSubject,
        level: currentLevel,
        score: score,
        date: new Date().toLocaleDateString('id-ID')
    });
    localStorage.setItem('quizHistory', JSON.stringify(history.slice(0, 10)));
}

function showStats() {
    const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    document.getElementById('total-latihan').textContent = history.length;
    
    if (history.length > 0) {
        const avg = Math.round(history.reduce((sum, item) => sum + item.score, 0) / history.length);
        document.getElementById('rata-nilai').textContent = avg + '%';
    }
    
    let historyHtml = '';
    history.forEach(item => {
        historyHtml += `
            <div class="history-item">
                <div>
                    <div>${item.subject} - ${item.level}</div>
                    <div class="date">${item.date}</div>
                </div>
                <div class="score">${item.score}%</div>
            </div>
        `;
    });
    document.getElementById('history-list').innerHTML = historyHtml || '<p style="color:#94A3B8">Belum ada riwayat</p>';
    
    showScreen('stats');
}

// Chatbot Functions
async function sendMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    if (!message) return;
    
    addMessage('user', message, 'chat-messages');
    input.value = '';
    
    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'mixtral-8x7b-32768',
                messages: [
                    {
                        role: 'system',
                        content: 'Kamu adalah AI Mentor OSN yang ramah dan membantu. Jawab dengan bahasa Indonesia yang sopan dan jelas.'
                    },
                    { role: 'user', content: message }
                ],
                temperature: 0.7
            })
        });
        
        const data = await response.json();
        const aiMessage = data.choices[0].message.content;
        addMessage('ai', aiMessage, 'chat-messages');
    } catch (error) {
        addMessage('ai', 'Maaf Kak, saya lagi gangguan. Coba lagi ya!', 'chat-messages');
    }
}

async function sendFullMessage() {
    const input = document.getElementById('chat-full-input');
    const message = input.value.trim();
    if (!message) return;
    
    addMessage('user', message, 'chat-messages-full');
    input.value = '';
    
    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'mixtral-8x7b-32768',
                messages: [
                    {
                        role: 'system',
                        content: 'Kamu adalah AI Mentor OSN yang super ramah dan membantu. Jawab dengan bahasa Indonesia yang sopan dan jelas. Panggil user "Kak". Gunakan bahasa sehari-hari yang hangat.'
                    },
                    { role: 'user', content: message }
                ],
                temperature: 0.7
            })
        });
        
        const data = await response.json();
        const aiMessage = data.choices[0].message.content;
        addMessage('ai', aiMessage, 'chat-messages-full');
    } catch (error) {
        addMessage('ai', 'Maaf Kak, koneksinya bermasalah. Coba lagi ya!', 'chat-messages-full');
    }
}

function addMessage(sender, text, containerId) {
    const container = document.getElementById(containerId);
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    messageDiv.innerHTML = `<p>${text}</p>`;
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
}

function toggleChat() {
    const chatBody = document.getElementById('chat-body');
    const toggle = document.getElementById('chat-toggle');
    chatBody.classList.toggle('collapsed');
    toggle.textContent = chatBody.classList.contains('collapsed') ? '▲' : '▼';
}

function showChatbot() {
    showScreen('chatbot');
}

function showScreen(screenName) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    
    switch(screenName) {
        case 'home':
            document.getElementById('home-screen').classList.add('active');
            break;
        case 'subjects':
            document.getElementById('subjects-screen').classList.add('active');
            break;
        case 'quiz':
            document.getElementById('quiz-screen').classList.add('active');
            break;
        case 'chatbot':
            document.getElementById('chatbot-screen').classList.add('active');
            break;
        case 'stats':
            document.getElementById('stats-screen').classList.add('active');
            break;
    }
}

function goBack() {
    if (document.getElementById('quiz-screen').classList.contains('active')) {
        clearInterval(timerInterval);
        if (confirm('Yakin keluar dari quiz? Progress akan hilang.')) {
            showScreen('home');
        }
    } else {
        showScreen('home');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    showScreen('home');
    
    // Load stats
    const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    document.getElementById('total-latihan').textContent = history.length;
    
    // Hitung streak sederhana
    if (history.length > 0) {
        const lastDate = new Date(history[0].date.split('/').reverse().join('-'));
        const today = new Date();
        const diffDays = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
        document.getElementById('streak').textContent = diffDays <= 1 ? `${history.length} hari` : '1 hari';
    }
});