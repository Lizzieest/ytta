document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('currentYear').textContent = new Date().getFullYear();
    checkAdminMode();
    initConfettiAndBalloons();
    initCakeInteraction();
    initCardGame();
    initGallery();
    initAdminPanel();
    initSmoothScroll();
    checkWebsiteLock();
});
function checkAdminMode() {
    const urlParams = new URLSearchParams(window.location.search);
    const adminMode = urlParams.get('admin');
    
    if (adminMode === 'true') {
        localStorage.setItem('birthdayWebsiteAdmin', 'true');
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}
function initAdminPanel() {
    const adminToggleBtn = document.getElementById('adminToggleBtn');
    const adminPanel = document.getElementById('adminPanel');
    const closeAdminBtn = document.getElementById('closeAdminBtn');
    const lockWebsiteBtn = document.getElementById('lockWebsiteBtn');
    const isAdmin = localStorage.getItem('birthdayWebsiteAdmin') === 'true';
    
    if (!isAdmin) {
        adminToggleBtn.style.display = 'none';
        return;
    }
    adminToggleBtn.style.display = 'flex';
    adminToggleBtn.addEventListener('click', function() {
        adminPanel.classList.toggle('show');
    });
    closeAdminBtn.addEventListener('click', function() {
        adminPanel.classList.remove('show');
    });
    lockWebsiteBtn.addEventListener('click', function() {
        if (confirm('Apakah Anda yakin ingin mengunci website? Setelah dikunci, tidak ada yang dapat mengubah konten website.')) {
            localStorage.removeItem('birthdayWebsiteAdmin');
            localStorage.setItem('birthdayWebsiteLocked', 'true');
            showLockMessage();
            adminPanel.classList.remove('show');
            adminToggleBtn.style.display = 'none';
            setTimeout(() => {
                window.location.reload();
            }, 3000);
        }
    });
    setupAdminGalleryControls();
}
function setupAdminGalleryControls() {
    const adminAddPhotoBtn = document.getElementById('adminAddPhotoBtn');
    const adminResetGalleryBtn = document.getElementById('adminResetGalleryBtn');
    const adminClearAllBtn = document.getElementById('adminClearAllBtn');
    adminAddPhotoBtn.addEventListener('click', function() {
        const urlInput = document.getElementById('adminPhotoUrl');
        const titleInput = document.getElementById('adminPhotoTitle');
        const categorySelect = document.getElementById('adminPhotoCategory');
        const url = urlInput.value.trim();
        const title = titleInput.value.trim();
        const category = categorySelect.value;
        if (!url || !title) {
            alert('Harap isi URL dan judul foto!');
            return;
        }
        if (!isValidImageUrl(url)) {
            alert('URL gambar tidak valid. Harap gunakan URL gambar yang langsung menuju ke file gambar (jpg, png, gif, dll).');
            return;
        }
        let photos = JSON.parse(localStorage.getItem('birthdayPhotos')) || getDefaultPhotos();
        photos.push({ url, title, category });
        localStorage.setItem('birthdayPhotos', JSON.stringify(photos));
        renderGallery();
        updatePhotoCounter();
        urlInput.value = '';
        titleInput.value = '';
        showNotification('Foto berhasil ditambahkan ke galeri!', 'success');
    });
    adminResetGalleryBtn.addEventListener('click', function() {
        if (confirm('Apakah Anda yakin ingin mengembalikan galeri ke foto default?')) {
            localStorage.setItem('birthdayPhotos', JSON.stringify(getDefaultPhotos()));
            renderGallery();
            updatePhotoCounter();
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.filter === 'all') {
                    btn.classList.add('active');
                }
            });
            showNotification('Galeri telah direset ke foto default.', 'info');
        }
    });
    adminClearAllBtn.addEventListener('click', function() {
        if (confirm('PERINGATAN: Apakah Anda yakin ingin menghapus SEMUA foto dari galeri? Tindakan ini tidak dapat dibatalkan.')) {
            localStorage.setItem('birthdayPhotos', JSON.stringify([]));
            renderGallery();
            updatePhotoCounter();
            showNotification('Semua foto telah dihapus dari galeri.', 'warning');
        }
    });
}
function isValidImageUrl(url) {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
    const urlLower = url.toLowerCase();
    return imageExtensions.some(ext => urlLower.includes(ext)) || 
           urlLower.startsWith('https://images.unsplash.com') ||
           urlLower.startsWith('https://source.unsplash.com');
}
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'} me-2"></i>
            ${message}
        </div>
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        z-index: 10001;
        transform: translateX(150%);
        transition: transform 0.3s ease;
        border-left: 5px solid #1d3557;
        max-width: 300px;
    }
    .notification.show {
        transform: translateX(0);
    }
    .notification-success {
        border-left-color: #28a745;
    }
    .notification-warning {
        border-left-color: #ffc107;
    }
    .notification-info {
        border-left-color: #17a2b8;
    }
    .notification-content {
        display: flex;
        align-items: center;
    }
`;
document.head.appendChild(notificationStyle);
function checkWebsiteLock() {
    const isLocked = localStorage.getItem('birthdayWebsiteLocked') === 'true';
    
    if (isLocked) {
        document.querySelectorAll('.filter-btn, .remove-photo-btn').forEach(btn => {
            btn.style.display = 'none';
        });
    }
}
function showLockMessage() {
    const lockOverlay = document.createElement('div');
    lockOverlay.className = 'lock-overlay';
    lockOverlay.innerHTML = `
        <div class="lock-content">
            <i class="fas fa-lock"></i>
            <h3>Website Telah Dikunci</h3>
            <p>Website ulang tahun ini sekarang telah dikunci dan siap diberikan kepada Jiejie tercinta.</p>
            <p>Tidak ada perubahan yang dapat dilakukan pada konten website.</p>
            <p class="mt-3"><small>Halaman akan dimuat ulang secara otomatis...</small></p>
        </div>
    `;
    document.body.appendChild(lockOverlay);
}
function initConfettiAndBalloons() {
    setTimeout(() => {
        triggerConfetti();
    }, 1000);
    setInterval(triggerConfetti, 30000);
    document.getElementById('home').addEventListener('click', function(e) {
        if (e.target.tagName !== 'A' && e.target.tagName !== 'BUTTON') {
            triggerConfetti();
        }
    });
}
function triggerConfetti() {
    confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#e63946', '#1d3557', '#7209b7', '#a8dadc']
    });
    setTimeout(() => {
        confetti({
            particleCount: 100,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#e63946', '#1d3557', '#7209b7']
        });
        confetti({
            particleCount: 100,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#e63946', '#1d3557', '#7209b7']
        });
    }, 250);
}
function initCakeInteraction() {
    const candles = document.querySelectorAll('.candle');
    const lightAllBtn = document.getElementById('lightAll');
    const blowAllBtn = document.getElementById('blowAll');
    const wishMessage = document.getElementById('wishMessage');
    const birthdayMessages = [
        "May in this b'day all your desires and wishes become true",
        "Thankies for alwasy become kind hearted people despite of everything that you've experienced, and thanks for always accompany everyone around you and giving em comfort zone",
        "Thankies for become my lovely big sis figure who alwasy scolding me whenever I'm doing something dumb cuz that's how you show your love language, thanks for keeping eyes on me I love you very much :3",
        "Jiejie, you're a blessing for everyone around you, thanks for surviving those rough day till now. You're sooo strong very very strong! Whenever you need a place to vent or someone who never judge you just reach me okayyy, I don't wanna you suffering alone and feeling lonely or empty",
        "Aight enjoy you +1 age day UwU"
    ];
    function updateCakeGlow() {
        const litCandles = document.querySelectorAll('.candle.lit').length;
        const cakeContainer = document.querySelector('.cake-container');
        if (litCandles > 0) {
            cakeContainer.classList.add('has-lit');
            const glowElement = document.querySelector('.cake-glow');
            if (glowElement) {
                glowElement.style.opacity = Math.min(0.1 + (litCandles * 0.15), 0.8);
            }
        } else {
            cakeContainer.classList.remove('has-lit');
        }
    }
    candles.forEach(candle => {
        candle.addEventListener('click', function() {
            this.classList.toggle('lit');
            updateCakeGlow();
            if (this.classList.contains('lit')) {
                const randomIndex = Math.floor(Math.random() * birthdayMessages.length);
                wishMessage.textContent = birthdayMessages[randomIndex];
                confetti({
                    particleCount: 30,
                    spread: 60,
                    origin: { y: 0.6 },
                    colors: ['#ff7675', '#74b9ff', '#a29bfe']
                });
            }
        });
    });
    lightAllBtn.addEventListener('click', function() {
        candles.forEach(candle => {
            candle.classList.add('lit');
        });
        updateCakeGlow();
        wishMessage.textContent = "I hope all these candles can bring more happiness and good fortune into you life jie and I wish every single good thing happened to you in the right timing :3";
        triggerConfetti();
    });
    blowAllBtn.addEventListener('click', function() {
        candles.forEach(candle => {
            candle.classList.remove('lit');
        });
        updateCakeGlow();
        blowAllBtn.innerHTML = '<i class="fas fa-wind me-2"></i>Blow fuhhh fuhhh.....';
        setTimeout(() => {
            blowAllBtn.innerHTML = '<i class="fas fa-wind me-2"></i>Blow All Candles';
            wishMessage.textContent = "Wish has made, may those wish becomes true sooner and messages from admin sent!!";
        }, 1000);
    });
}
function initCardGame() {
    const gameContainer = document.querySelector('.memory-game');
    const resetBtn = document.getElementById('resetCards');
    const resultMessage = document.querySelector('.result-message');
    const cardValues = [
        '🎁', '🎂', '🎈', '🎉', 
        '❤️', '⭐', '🥳', '🎊',
        '🎁', '🎂', '🎈', '🎉'
    ];
    const specialCard = 'Happy Birthday My Beloved Jiejie!';
    let flippedCards = [];
    let matchedCards = [];
    function createCards() {
        gameContainer.innerHTML = '';
        flippedCards = [];
        matchedCards = [];
        resultMessage.classList.add('d-none');
        const shuffledCards = [...cardValues].sort(() => Math.random() - 0.5);
        const specialIndex = Math.floor(Math.random() * shuffledCards.length);
        shuffledCards.splice(specialIndex, 0, specialCard);
        shuffledCards.forEach((value, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.dataset.index = index;
            card.dataset.value = value;
            card.innerHTML = `
                <div class="card-inner">
                    <div class="card-front">
                        <i class="fas fa-question"></i>
                    </div>
                    <div class="card-back">
                        ${value === specialCard ? '<div class="special-card">🎉<br><small>Pesan Spesial!</small></div>' : value}
                    </div>
                </div>
            `;
            card.addEventListener('click', flipCard);
            gameContainer.appendChild(card);
        });
    }
    function flipCard() {
        if (flippedCards.length >= 2 || this.classList.contains('flipped') || matchedCards.includes(this)) {
            return;
        }
        this.classList.add('flipped');
        flippedCards.push(this);
        if (flippedCards.length === 2) {
            const card1 = flippedCards[0];
            const card2 = flippedCards[1];
            if (card1.dataset.value === specialCard || card2.dataset.value === specialCard) {
                setTimeout(() => {
                    resultMessage.classList.remove('d-none');
                    card1.classList.add('matched');
                    card2.classList.add('matched');
                    matchedCards.push(card1, card2);
                    flippedCards = [];
                    triggerConfetti();
                }, 500);
            } else if (card1.dataset.value === card2.dataset.value) {
                setTimeout(() => {
                    card1.classList.add('matched');
                    card2.classList.add('matched');
                    matchedCards.push(card1, card2);
                    flippedCards = [];
                }, 500);
            } else {
                setTimeout(() => {
                    card1.classList.remove('flipped');
                    card2.classList.remove('flipped');
                    flippedCards = [];
                }, 1000);
            }
        }
    }
    resetBtn.addEventListener('click', createCards);
    createCards();
}
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}
window.addEventListener('resize', function() {
    const cakeContainer = document.querySelector('.cake-container');
    if (cakeContainer && window.innerWidth < 768) {
        cakeContainer.style.marginBottom = '30px';
    }
});