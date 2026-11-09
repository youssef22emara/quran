// روابط السور من موقع MP3Quran.net
const surahLinks = {
    'سورة الفاتحة': 'https://server14.mp3quran.net/mansor/001.mp3',
    'سورة البقرة': 'https://server14.mp3quran.net/mansor/002.mp3',
    'سورة آل عمران': 'https://server14.mp3quran.net/mansor/003.mp3',
    'سورة النساء': 'https://server14.mp3quran.net/mansor/004.mp3',
    'سورة المائدة': 'https://server14.mp3quran.net/mansor/005.mp3',
    'سورة الأنعام': 'https://server14.mp3quran.net/mansor/006.mp3',
    'سورة الأعراف': 'https://server14.mp3quran.net/mansor/007.mp3',
    'سورة الأنفال': 'https://server14.mp3quran.net/mansor/008.mp3',
    'سورة التوبة': 'https://server14.mp3quran.net/mansor/009.mp3',
    'سورة يونس': 'https://server14.mp3quran.net/mansor/010.mp3',
    'سورة هود': 'https://server14.mp3quran.net/mansor/011.mp3',
    'سورة يوسف': 'https://server14.mp3quran.net/mansor/012.mp3',
    'سورة الرعد': 'https://server14.mp3quran.net/mansor/013.mp3',
    'سورة إبراهيم': 'https://server14.mp3quran.net/mansor/014.mp3',
    'سورة الحجر': 'https://server14.mp3quran.net/mansor/015.mp3',
    'سورة النحل': 'https://server14.mp3quran.net/mansor/016.mp3',
    'سورة الإسراء': 'https://server14.mp3quran.net/mansor/017.mp3',
    'سورة الكهف': 'https://server14.mp3quran.net/mansor/018.mp3',
    'سورة مريم': 'https://server14.mp3quran.net/mansor/019.mp3',
    'سورة طه': 'https://server14.mp3quran.net/mansor/020.mp3',
    'سورة الأنبياء': 'https://server14.mp3quran.net/mansor/021.mp3',
    'سورة الحج': 'https://server14.mp3quran.net/mansor/022.mp3',
    'سورة المؤمنون': 'https://server14.mp3quran.net/mansor/023.mp3',
    'سورة النور': 'https://server14.mp3quran.net/mansor/024.mp3',
    'سورة الفرقان': 'https://server14.mp3quran.net/mansor/025.mp3',
    'سورة الشعراء': 'https://server14.mp3quran.net/mansor/026.mp3',
    'سورة النمل': 'https://server14.mp3quran.net/mansor/027.mp3',
    'سورة القصص': 'https://server14.mp3quran.net/mansor/028.mp3',
    'سورة العنكبوت': 'https://server14.mp3quran.net/mansor/029.mp3',
    'سورة الروم': 'https://server14.mp3quran.net/mansor/030.mp3',
    'سورة لقمان': 'https://server14.mp3quran.net/mansor/031.mp3',
    'سورة السجدة': 'https://server14.mp3quran.net/mansor/032.mp3',
    'سورة الأحزاب': 'https://server14.mp3quran.net/mansor/033.mp3',
    'سورة سبأ': 'https://server14.mp3quran.net/mansor/034.mp3',
    'سورة فاطر': 'https://server14.mp3quran.net/mansor/035.mp3',
    'سورة يس': 'https://server14.mp3quran.net/mansor/036.mp3',
    'سورة الصافات': 'https://server14.mp3quran.net/mansor/037.mp3',
    'سورة ص': 'https://server14.mp3quran.net/mansor/038.mp3',
    'سورة الزمر': 'https://server14.mp3quran.net/mansor/039.mp3',
    'سورة غافر': 'https://server14.mp3quran.net/mansor/040.mp3',
    'سورة فصلت': 'https://server14.mp3quran.net/mansor/041.mp3',
    'سورة الشورى': 'https://server14.mp3quran.net/mansor/042.mp3',
    'سورة الزخرف': 'https://server14.mp3quran.net/mansor/043.mp3',
    'سورة الدخان': 'https://server14.mp3quran.net/mansor/044.mp3',
    'سورة الجاثية': 'https://server14.mp3quran.net/mansor/045.mp3',
    'سورة الأحقاف': 'https://server14.mp3quran.net/mansor/046.mp3',
    'سورة محمد': 'https://server14.mp3quran.net/mansor/047.mp3',
    'سورة الفتح': 'https://server14.mp3quran.net/mansor/048.mp3',
    'سورة الحجرات': 'https://server14.mp3quran.net/mansor/049.mp3',
    'سورة ق': 'https://server14.mp3quran.net/mansor/050.mp3',
    'سورة الذاريات': 'https://server14.mp3quran.net/mansor/051.mp3',
    'سورة الطور': 'https://server14.mp3quran.net/mansor/052.mp3',
    'سورة النجم': 'https://server14.mp3quran.net/mansor/053.mp3',
    'سورة القمر': 'https://server14.mp3quran.net/mansor/054.mp3',
    'سورة الرحمن': 'https://server14.mp3quran.net/mansor/055.mp3',
    'سورة الواقعة': 'https://server14.mp3quran.net/mansor/056.mp3',
    'سورة الحديد': 'https://server14.mp3quran.net/mansor/057.mp3',
    'سورة المجادلة': 'https://server14.mp3quran.net/mansor/058.mp3',
    'سورة الحشر': 'https://server14.mp3quran.net/mansor/059.mp3',
    'سورة الممتحنة': 'https://server14.mp3quran.net/mansor/060.mp3',
    'سورة الصف': 'https://server14.mp3quran.net/mansor/061.mp3',
    'سورة الجمعة': 'https://server14.mp3quran.net/mansor/062.mp3',
    'سورة المنافقون': 'https://server14.mp3quran.net/mansor/063.mp3',
    'سورة التغابن': 'https://server14.mp3quran.net/mansor/064.mp3',
    'سورة الطلاق': 'https://server14.mp3quran.net/mansor/065.mp3',
    'سورة التحريم': 'https://server14.mp3quran.net/mansor/066.mp3',
    'سورة الملك': 'https://server14.mp3quran.net/mansor/067.mp3',
    'سورة القلم': 'https://server14.mp3quran.net/mansor/068.mp3',
    'سورة الحاقة': 'https://server14.mp3quran.net/mansor/069.mp3',
    'سورة المعارج': 'https://server14.mp3quran.net/mansor/070.mp3',
    'سورة نوح': 'https://server14.mp3quran.net/mansor/071.mp3',
    'سورة الجن': 'https://server14.mp3quran.net/mansor/072.mp3',
    'سورة المزمل': 'https://server14.mp3quran.net/mansor/073.mp3',
    'سورة المدثر': 'https://server14.mp3quran.net/mansor/074.mp3',
    'سورة القيامة': 'https://server14.mp3quran.net/mansor/075.mp3',
    'سورة الإنسان': 'https://server14.mp3quran.net/mansor/076.mp3',
    'سورة المرسلات': 'https://server14.mp3quran.net/mansor/077.mp3',
    'سورة النبأ': 'https://server14.mp3quran.net/mansor/078.mp3',
    'سورة النازعات': 'https://server14.mp3quran.net/mansor/079.mp3',
    'سورة عبس': 'https://server14.mp3quran.net/mansor/080.mp3',
    'سورة التكوير': 'https://server14.mp3quran.net/mansor/081.mp3',
    'سورة الانفطار': 'https://server14.mp3quran.net/mansor/082.mp3',
    'سورة المطففين': 'https://server14.mp3quran.net/mansor/083.mp3',
    'سورة الانشقاق': 'https://server14.mp3quran.net/mansor/084.mp3',
    'سورة البروج': 'https://server14.mp3quran.net/mansor/085.mp3',
    'سورة الطارق': 'https://server14.mp3quran.net/mansor/086.mp3',
    'سورة الأعلى': 'https://server14.mp3quran.net/mansor/087.mp3',
    'سورة الغاشية': 'https://server14.mp3quran.net/mansor/088.mp3',
    'سورة الفجر': 'https://server14.mp3quran.net/mansor/089.mp3',
    'سورة البلد': 'https://server14.mp3quran.net/mansor/090.mp3',
    'سورة الشمس': 'https://server14.mp3quran.net/mansor/091.mp3',
    'سورة الليل': 'https://server14.mp3quran.net/mansor/092.mp3',
    'سورة الضحى': 'https://server14.mp3quran.net/mansor/093.mp3',
    'سورة الشرح': 'https://server14.mp3quran.net/mansor/094.mp3',
    'سورة التين': 'https://server14.mp3quran.net/mansor/095.mp3',
    'سورة العلق': 'https://server14.mp3quran.net/mansor/096.mp3',
    'سورة القدر': 'https://server14.mp3quran.net/mansor/097.mp3',
    'سورة البينة': 'https://server14.mp3quran.net/mansor/098.mp3',
    'سورة الزلزلة': 'https://server14.mp3quran.net/mansor/099.mp3',
    'سورة العاديات': 'https://server14.mp3quran.net/mansor/100.mp3',
    'سورة القارعة': 'https://server14.mp3quran.net/mansor/101.mp3',
    'سورة التكاثر': 'https://server14.mp3quran.net/mansor/102.mp3',
    'سورة العصر': 'https://server14.mp3quran.net/mansor/103.mp3',
    'سورة الهمزة': 'https://server14.mp3quran.net/mansor/104.mp3',
    'سورة الفيل': 'https://server14.mp3quran.net/mansor/105.mp3',
    'سورة قريش': 'https://server14.mp3quran.net/mansor/106.mp3',
    'سورة الماعون': 'https://server14.mp3quran.net/mansor/107.mp3',
    'سورة الكوثر': 'https://server14.mp3quran.net/mansor/108.mp3',
    'سورة الكافرون': 'https://server14.mp3quran.net/mansor/109.mp3',
    'سورة النصر': 'https://server14.mp3quran.net/mansor/110.mp3',
    'سورة المسد': 'https://server14.mp3quran.net/mansor/111.mp3',
    'سورة الإخلاص': 'https://server14.mp3quran.net/mansor/112.mp3',
    'سورة الفلق': 'https://server14.mp3quran.net/mansor/113.mp3',
    'سورة الناس': 'https://server14.mp3quran.net/mansor/114.mp3'
};

// تحديث عنوان السورة في واجهة المستخدم
function updateSurahTitle(title) {
    const surahTitle = document.getElementById('current-surah');
    surahTitle.textContent = title;
}

// تحديث مصدر الصوت
function updateAudioSource(source) {
    const audioPlayer = document.getElementById('quran-audio');
    audioPlayer.src = source;
    audioPlayer.load();
    audioPlayer.play();
}

// إضافة مستمعي الأحداث للسور
document.addEventListener('DOMContentLoaded', function() {
    const surahList = document.querySelectorAll('.surah-list li');
    
    surahList.forEach(surah => {
        surah.addEventListener('click', function() {
            const surahName = this.textContent;
            const audioSource = surahLinks[surahName];
            
            if (audioSource) {
                updateSurahTitle(surahName);
                updateAudioSource(audioSource);
                
                // إزالة التحديد من جميع السور
                surahList.forEach(item => item.classList.remove('active'));
                // إضافة التحديد للسورة المختارة
                this.classList.add('active');
            }
        });
    });
});
// عناصر التحكم في مشغل الصوت
function initAudioControls() {
    const audioPlayer = document.getElementById('quran-audio');
    if (!audioPlayer || audioPlayer.dataset.controlsReady === 'true') return;
    audioPlayer.dataset.controlsReady = 'true';

    const playBtn = document.getElementById('play-pause');
    const repeatBtn = document.getElementById('repeat-btn');
    const downloadBtn = document.getElementById('download-btn');
    const progress = document.getElementById('progress');
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');
    const disc = document.querySelector('.disc');
    const discImage = document.querySelector('.disc-image');

    function setPlayIcon(isPlaying) {
        const icon = playBtn?.querySelector('i');
        if (!icon) return;
        icon.classList.toggle('fa-play', !isPlaying);
        icon.classList.toggle('fa-pause', isPlaying);
    }

    function setPlayingUi(isPlaying) {
        setPlayIcon(isPlaying);
        disc?.classList.toggle('playing', isPlaying);
        discImage?.classList.toggle('playing', isPlaying);
    }

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds <= 0) return '00:00';
        const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
        const rest = Math.floor(seconds % 60).toString().padStart(2, '0');
        return `${minutes}:${rest}`;
    }

    playBtn?.addEventListener('click', () => {
        if (!audioPlayer.currentSrc && !audioPlayer.src) return;
        if (audioPlayer.paused) {
            audioPlayer.play().catch(() => {});
        } else {
            audioPlayer.pause();
        }
    });

    repeatBtn?.addEventListener('click', function () {
        audioPlayer.loop = !audioPlayer.loop;
        this.classList.toggle('active', audioPlayer.loop);
        this.setAttribute('aria-pressed', String(audioPlayer.loop));
    });

    audioPlayer.addEventListener('loadedmetadata', () => {
        if (durationEl) durationEl.textContent = formatTime(audioPlayer.duration || 0);
        if (downloadBtn) downloadBtn.href = audioPlayer.currentSrc || audioPlayer.src || '#';
    });

    audioPlayer.addEventListener('timeupdate', () => {
        if (currentTimeEl) currentTimeEl.textContent = formatTime(audioPlayer.currentTime || 0);
        if (progress && audioPlayer.duration) {
            progress.value = ((audioPlayer.currentTime / audioPlayer.duration) * 100) || 0;
        }
    });

    progress?.addEventListener('input', () => {
        if (!audioPlayer.duration) return;
        audioPlayer.currentTime = (Number(progress.value) / 100) * audioPlayer.duration;
    });

    audioPlayer.addEventListener('play', () => setPlayingUi(true));
    audioPlayer.addEventListener('pause', () => setPlayingUi(false));
    audioPlayer.addEventListener('ended', () => {
        if (!audioPlayer.loop) setPlayingUi(false);
    });
}

document.addEventListener('DOMContentLoaded', initAudioControls);