import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, push, onValue, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "ISI_API_KEY",
    authDomain: "ISI_AUTH_DOMAIN",
    databaseURL: "ISI_DATABASE_URL",
    projectId: "ISI_PROJECT_ID",
    storageBucket: "ISI_STORAGE_BUCKET",
    messagingSenderId: "ISI_MESSAGING_SENDER_ID",
    appId: "ISI_APP_ID"
};

let app, db;
try {
    app = initializeApp(firebaseConfig);
    db = getDatabase(app);
} catch (e) {}

const PHOTO_LIST = [
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=400&q=80"
];

const TARGET_DATE = new Date("Dec 12, 2026 08:00:00").getTime();
const MAPS_LINK = "https://maps.google.com";

window.addEventListener('load', () => {
    document.getElementById('loading').style.opacity = '0';
    setTimeout(() => {
        document.getElementById('loading').style.display = 'none';
    }, 500);

    const urlParams = new URLSearchParams(window.location.search);
    const guestName = urlParams.get('to') || 'Tamu Undangan';
    document.getElementById('guest-name').innerText = guestName;
    document.getElementById('form-name').value = guestName !== 'Tamu Undangan' ? guestName : '';

    initGallery();
    initReactButtons();
    startFloatingFlowers();
    if (db) listenToData();
});

const btnOpen = document.getElementById('btn-open');
const welcomeScreen = document.getElementById('welcome-screen');
const mainContent = document.getElementById('main-content');
const audio = document.getElementById('bg-audio');
const musicBtn = document.getElementById('music-btn');
const bottomNav = document.getElementById('bottom-nav');

btnOpen.addEventListener('click', () => {
    welcomeScreen.style.transform = 'translateY(-100vh)';
    welcomeScreen.style.opacity = '0';
    mainContent.style.display = 'block';
    
    setTimeout(() => {
        welcomeScreen.style.display = 'none';
        bottomNav.classList.add('show');
        musicBtn.classList.add('show');
        playAudio();
        initObserver();
    }, 1000);
});

let isPlaying = false;
function playAudio() {
    audio.play().then(() => {
        isPlaying = true;
        musicBtn.classList.add('playing');
    }).catch(() => {
        isPlaying = false;
        musicBtn.classList.remove('playing');
    });
}

musicBtn.addEventListener('click', () => {
    if (isPlaying) {
        audio.pause();
        musicBtn.classList.remove('playing');
    } else {
        audio.play();
        musicBtn.classList.add('playing');
    }
    isPlaying = !isPlaying;
});

function initObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-item');
    
    mainContent.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (mainContent.scrollTop >= sectionTop - 100) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href').includes(current)) {
                item.classList.add('active');
            }
        });
    });
}

function updateCountdown() {
    const now = new Date().getTime();
    const distance = TARGET_DATE - now;

    if (distance < 0) {
        document.getElementById('countdown').style.display = 'none';
        document.getElementById('cd-text').style.display = 'block';
        return;
    }

    document.getElementById('cd-day').innerText = String(Math.floor(distance / (1000 * 60 * 60 * 24))).padStart(2, '0');
    document.getElementById('cd-hour').innerText = String(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
    document.getElementById('cd-min').innerText = String(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
    document.getElementById('cd-sec').innerText = String(Math.floor((distance % (1000 * 60)) / 1000)).padStart(2, '0');
}
setInterval(updateCountdown, 1000);
updateCountdown();

function initGallery() {
    const grid = document.getElementById('gallery-grid');
    PHOTO_LIST.forEach(src => {
        const div = document.createElement('div');
        div.className = 'gallery-item';
        div.innerHTML = `<img src="${src}" alt="Gallery" loading="lazy">`;
        div.onclick = () => openLightbox(src);
        grid.appendChild(div);
    });
}

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
function openLightbox(src) {
    lightboxImg.src = src;
    lightbox.classList.add('show');
}
document.getElementById('lightbox-close').onclick = () => lightbox.classList.remove('show');
lightbox.onclick = (e) => {
    if (e.target === lightbox) lightbox.classList.remove('show');
}

window.openMaps = () => {
    window.open(MAPS_LINK, '_blank');
};

window.copyRekening = (num) => {
    navigator.clipboard.writeText(num).then(() => {
        showToast('Nomor berhasil disalin!');
    }).catch(() => {
        const textArea = document.createElement("textarea");
        textArea.value = num;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            showToast('Nomor berhasil disalin!');
        } catch (err) {}
        document.body.removeChild(textArea);
    });
};

function showToast(msg) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = msg;
    container.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function startFloatingFlowers() {
    const container = document.getElementById('flower-container');
    const emos = ['🌸', '🤍', '✨'];
    setInterval(() => {
        const flower = document.createElement('div');
        flower.className = 'flower';
        flower.innerText = emos[Math.floor(Math.random() * emos.length)];
        flower.style.left = Math.random() * 100 + 'vw';
        flower.style.animationDuration = Math.random() * 3 + 5 + 's';
        flower.style.fontSize = Math.random() * 10 + 10 + 'px';
        container.appendChild(flower);
        setTimeout(() => flower.remove(), 8000);
    }, 800);
}

function initReactButtons() {
    const btns = document.querySelectorAll('.react-btn');
    const input = document.getElementById('form-react');
    
    btns[0].classList.add('selected');
    
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            btns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            input.value = btn.getAttribute('data-react');
        });
    });
}

const form = document.getElementById('rsvp-form');
const btnSubmit = document.getElementById('btn-submit');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!db) {
        showToast('Sistem database belum dikonfigurasi.');
        return;
    }
    
    const name = document.getElementById('form-name').value.trim();
    const attendance = document.getElementById('form-attendance').value;
    const message = document.getElementById('form-message').value.trim();
    const react = document.getElementById('form-react').value;
    
    if (!name || !message) return;
    
    if (localStorage.getItem('wedding_rsvp_sent')) {
        showToast('Anda sudah mengirim pesan sebelumnya.');
        return;
    }
    
    btnSubmit.disabled = true;
    btnSubmit.innerText = 'Mengirim...';
    
    try {
        await push(ref(db, 'wedding/messages'), {
            name, attendance, message, react,
            timestamp: serverTimestamp()
        });
        
        localStorage.setItem('wedding_rsvp_sent', 'true');
        showToast('Pesan berhasil dikirim!');
        form.reset();
        document.querySelectorAll('.react-btn')[0].click();
    } catch (err) {
        showToast('Gagal mengirim pesan.');
    } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerText = 'Kirim Pesan';
    }
});

function listenToData() {
    onValue(ref(db, 'wedding/messages'), (snapshot) => {
        const list = document.getElementById('message-list');
        list.innerHTML = '';
        let hadir = 0, ragu = 0, tidak = 0;
        
        if (snapshot.exists()) {
            const data = [];
            snapshot.forEach(child => {
                data.push(child.val());
            });
            
            data.reverse().forEach(item => {
                if (item.attendance === 'Hadir') hadir++;
                else if (item.attendance === 'Masih Ragu') ragu++;
                else tidak++;
                
                const timeStr = item.timestamp ? new Date(item.timestamp).toLocaleDateString('id-ID') : '';
                
                const div = document.createElement('div');
                div.className = 'message-item';
                div.innerHTML = `
                    <div class="message-header">
                        <div class="message-name">${item.react} ${item.name}</div>
                        <div class="message-time">${timeStr}</div>
                    </div>
                    <div class="message-text">${item.message}</div>
                    <div style="font-size:0.7rem; color:var(--rosegold); margin-top:5px; font-weight:500;">
                        Kehadiran: ${item.attendance}
                    </div>
                `;
                list.appendChild(div);
            });
        }
        
        document.getElementById('stat-hadir').innerText = hadir;
        document.getElementById('stat-ragu').innerText = ragu;
        document.getElementById('stat-tidak').innerText = tidak;
    });
}
