// --- klik_game.js (Versi dengan Papan Skor dan Input Nama) ---

// Objek untuk mengelola semua state dan elemen DOM
const GameState = {
    // 1. Ambil Elemen dari HTML (DOM)
    scoreBoard: document.getElementById('scoreBoard'),
    timerDisplay: document.getElementById('timer'),
    gameButton: document.getElementById('gameButton'),
    startButton: document.getElementById('startButton'),
    nameInput: document.getElementById('playerName'),
    leaderboardList: document.getElementById('highScoresList'),

    // 2. Variabel Game
    score: 0,
    timeLeft: 10,
    gameInterval: null,
    isGameRunning: false,
    
    // Key untuk localStorage
    STORAGE_KEY: 'quickClickHighScores' 
};

// --- Fungsi Pengelolaan Skor Tertinggi (LocalStorage) ---

/**
 * Mengambil array skor tertinggi dari localStorage.
 * Mengembalikan array kosong jika belum ada data.
 */
function getHighScores() {
    const scoresJSON = localStorage.getItem(GameState.STORAGE_KEY);
    return scoresJSON ? JSON.parse(scoresJSON) : [];
}

/**
 * Menyimpan skor baru dan memperbarui daftar skor tertinggi.
 * @param {string} name - Nama pemain.
 * @param {number} score - Skor yang dicapai.
 */
function saveHighScore(name, score) {
    const highScores = getHighScores();
    
    // Tambahkan skor baru
    const newScoreEntry = { name, score, date: new Date().toLocaleString() };
    highScores.push(newScoreEntry);
    
    // Urutkan dari skor tertinggi ke terendah
    highScores.sort((a, b) => b.score - a.score);
    
    // Ambil hanya 10 skor tertinggi
    const top10Scores = highScores.slice(0, 10);
    
    // Simpan kembali ke localStorage
    localStorage.setItem(GameState.STORAGE_KEY, JSON.stringify(top10Scores));
    
    // Perbarui tampilan papan skor
    displayHighScores(top10Scores);
}

/**
 * Menampilkan daftar skor tertinggi ke elemen HTML.
 * @param {Array<Object>} scores - Array skor tertinggi.
 */
function displayHighScores(scores) {
    GameState.leaderboardList.innerHTML = scores.map((entry, index) => {
        return `
            <li>
                <span>${index + 1}. ${entry.name}</span>
                <strong>${entry.score} klik</strong>
            </li>
        `;
    }).join('');
}


// --- Fungsi Logika Utama Game ---

function updateDisplay() {
    GameState.scoreBoard.textContent = `Skor: ${GameState.score}`;
    GameState.timerDisplay.textContent = `Waktu: ${GameState.timeLeft} detik`;
}

function handleGameClick() {
    if (GameState.isGameRunning) {
        GameState.score++;
        updateDisplay();
    }
}

function startGame() {
    // Validasi Nama Pemain
    const playerName = GameState.nameInput.value.trim();
    if (playerName.length < 2) {
        alert('Mohon masukkan nama Anda minimal 2 karakter sebelum memulai!');
        GameState.nameInput.focus();
        return;
    }
    
    if (GameState.isGameRunning) return;

    // Reset dan atur kondisi awal
    GameState.score = 0;
    GameState.timeLeft = 10;
    updateDisplay(); 

    // Update Status Game dan Kontrol Tombol
    GameState.isGameRunning = true;
    GameState.startButton.disabled = true;
    GameState.startButton.textContent = 'Game Sedang Berjalan...';
    GameState.gameButton.classList.add('active'); // Aktifkan tombol klik
    GameState.nameInput.disabled = true; // Kunci input nama saat game berjalan
    
    // Set Interval untuk menghitung mundur waktu
    GameState.gameInterval = setInterval(() => {
        GameState.timeLeft--;
        updateDisplay();
        
        if (GameState.timeLeft <= 0) {
            endGame();
        }
    }, 1000); 
}

function endGame() {
    clearInterval(GameState.gameInterval);
    
    // Update Status Game dan Kontrol Tombol
    GameState.isGameRunning = false;
    GameState.startButton.disabled = false;
    GameState.startButton.textContent = 'Mulai Game';
    GameState.gameButton.classList.remove('active');
    GameState.nameInput.disabled = false; // Buka kunci input nama
    
    // Dapatkan nama pemain saat ini
    const playerName = GameState.nameInput.value;

    // Simpan skor baru dan perbarui papan skor
    saveHighScore(playerName, GameState.score);
    
    // Tampilkan hasil akhir
    alert(`Waktu Habis, ${playerName}! Skor Akhir Anda adalah: ${GameState.score} klik.`);
}

/**
 * Fungsi inisialisasi untuk mengatur semua Event Listener dan memuat skor awal.
 */
function initGame() {
    // Tampilkan skor dan waktu awal
    updateDisplay(); 
    
    // Muat dan tampilkan skor tertinggi yang tersimpan di localStorage
    displayHighScores(getHighScores());
    
    // 1. Tombol Klik SAYA (Menambah skor)
    GameState.gameButton.addEventListener('click', handleGameClick);

    // 2. Tombol Mulai Game
    GameState.startButton.addEventListener('click', startGame);
}

// Jalankan inisialisasi game saat script dimuat
initGame();
