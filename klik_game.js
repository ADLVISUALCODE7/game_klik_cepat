// --- klik_game.js (Versi dengan High Score) ---

// Objek untuk mengelola semua state dan elemen DOM
const GameState = {
    // 1. Ambil Elemen dari HTML (DOM)
    scoreBoard: document.getElementById('scoreBoard'),
    timerDisplay: document.getElementById('timer'),
    gameButton: document.getElementById('gameButton'),
    startButton: document.getElementById('startButton'),
    playerNameInput: document.getElementById('playerNameInput'), // Elemen baru
    highScoresList: document.getElementById('highScoresList'), // Elemen baru

    // 2. Variabel Game
    score: 0,
    timeLeft: 10, 
    gameInterval: null, 
    isGameRunning: false,
    HIGH_SCORES_KEY: 'quickClickHighScores' // Kunci untuk LocalStorage
};

// --- Fungsi Pengelolaan Skor Tertinggi ---

/**
 * Memuat skor tertinggi dari LocalStorage, atau mengembalikan array kosong.
 * @returns {Array<{name: string, score: number}>} Daftar skor.
 */
function loadHighScores() {
    const scoresJSON = localStorage.getItem(GameState.HIGH_SCORES_KEY);
    return scoresJSON ? JSON.parse(scoresJSON) : [];
}

/**
 * Menyimpan skor baru jika masuk 10 besar.
 */
function saveScore() {
    const playerName = GameState.playerNameInput.value || 'Pemain Anonim';
    const newScore = {
        name: playerName,
        score: GameState.score
    };

    let highScores = loadHighScores();
    
    // Tambahkan skor baru
    highScores.push(newScore);
    
    // Urutkan dari skor tertinggi ke terendah
    highScores.sort((a, b) => b.score - a.score);
    
    // Ambil hanya 10 skor teratas
    highScores = highScores.slice(0, 10);

    // Simpan kembali ke LocalStorage
    localStorage.setItem(GameState.HIGH_SCORES_KEY, JSON.stringify(highScores));
    
    // Perbarui tampilan skor tertinggi
    renderHighScores();
}

/**
 * Menampilkan daftar 10 skor tertinggi ke DOM.
 */
function renderHighScores() {
    const highScores = loadHighScores();
    GameState.highScoresList.innerHTML = ''; // Bersihkan daftar lama

    if (highScores.length === 0) {
        GameState.highScoresList.innerHTML = '<li>Belum ada skor yang tercatat.</li>';
        return;
    }

    highScores.forEach((scoreData, index) => {
        const listItem = document.createElement('li');
        listItem.innerHTML = `
            <strong>${index + 1}. ${scoreData.name}</strong> 
            <span>${scoreData.score} klik</span>
        `;
        GameState.highScoresList.appendChild(listItem);
    });
}


// --- Fungsi Logika Utama Game ---

/**
 * Memperbarui tampilan skor dan waktu di DOM.
 */
function updateDisplay() {
    GameState.scoreBoard.textContent = `Skor: ${GameState.score}`;
    GameState.timerDisplay.textContent = `Waktu: ${GameState.timeLeft} detik`;
}

/**
 * Fungsi yang dipanggil saat tombol KLIK SAYA diklik.
 */
function handleGameClick() {
    if (GameState.isGameRunning) {
        GameState.score++;
        updateDisplay();
    }
}

/**
 * Fungsi untuk memulai game.
 */
function startGame() {
    // --- Pengecekan Input Nama ---
    const playerName = GameState.playerNameInput.value.trim();
    if (!playerName) {
        alert("Mohon masukkan nama Anda sebelum memulai game!");
        GameState.playerNameInput.focus();
        return;
    }
    
    if (GameState.isGameRunning) return; 

    // Reset kondisi awal
    GameState.score = 0;
    GameState.timeLeft = 10;
    
    updateDisplay(); 

    // Update Status Game dan Kontrol Tombol
    GameState.isGameRunning = true;
    GameState.startButton.disabled = true;
    GameState.startButton.textContent = 'Game Sedang Berjalan...';
    GameState.gameButton.classList.add('active'); 
    GameState.playerNameInput.disabled = true; // Nonaktifkan input nama selama bermain
    
    // Set Interval untuk menghitung mundur waktu (Game Loop)
    GameState.gameInterval = setInterval(() => {
        GameState.timeLeft--;
        updateDisplay();
        
        if (GameState.timeLeft <= 0) {
            endGame();
        }
    }, 1000); 
}

/**
 * Fungsi untuk mengakhiri permainan.
 */
function endGame() {
    // Hentikan timer
    clearInterval(GameState.gameInterval);
    
    // Simpan skor baru dan perbarui daftar high score
    saveScore();

    // Update Status Game dan Kontrol Tombol
    GameState.isGameRunning = false;
    GameState.startButton.disabled = false;
    GameState.startButton.textContent = 'Mulai Game';
    GameState.gameButton.classList.remove('active'); 
    GameState.playerNameInput.disabled = false; // Aktifkan input nama kembali
    
    // Tampilkan hasil akhir
    alert(`Waktu Habis! Skor Akhir Anda adalah: ${GameState.score} klik.`);
}

/**
 * Fungsi inisialisasi untuk mengatur semua Event Listener.
 */
function initGame() {
    // Pastikan display diatur ke nilai awal
    updateDisplay(); 
    
    // Muat dan tampilkan skor tertinggi saat halaman pertama kali dimuat
    renderHighScores();

    // 1. Tombol Klik SAYA (Menambah skor)
    GameState.gameButton.addEventListener('click', handleGameClick);

    // 2. Tombol Mulai Game
    GameState.startButton.addEventListener('click', startGame);
}

// Jalankan inisialisasi game saat script dimuat
initGame();