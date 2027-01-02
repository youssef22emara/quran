// الصوت في الخلفية: إشعار وأزرار تحكم على شاشة القفل
import { MediaSession } from '@capgo/capacitor-media-session';

const ignore = () => {};
let lastPosition = 0;
let lastTrack = '';

const state = (playbackState) => MediaSession.setPlaybackState({ playbackState }).catch(ignore);

function trackInfo(reciter) {
  const title = (document.getElementById('current-surah') || document.getElementById('currentSurahName'))?.textContent.trim();
  const artist = reciter || document.getElementById('miniReciterName')?.textContent.trim()
    || document.querySelector('h1:not(.sr-only)')?.textContent.trim();
  return { title: title || 'تلاوة', artist: artist || 'نور الحياة', album: 'نور الحياة' };
}

// الصورة تُرسل كبيانات لأن الجزء الأصلي لا يرى ملفات التطبيق
function artwork() {
  const img = document.querySelector('.disc-image, #currentReciterAvatar, .scholar-image, .gl-disc img, h1 ~ img, img[src*="imges/"]:not([src*="logo"])');
  if (!img?.complete || !img.naturalWidth) return [];
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    canvas.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
    return [{ src: canvas.toDataURL('image/jpeg', 0.85), sizes: '256x256', type: 'image/jpeg' }];
  } catch { return []; }
}

// السورة التالية أو السابقة في أي مشغل
function step(direction) {
  const button = document.getElementById(direction > 0 ? 'next-btn' : 'prev-btn');
  if (button) return button.click();
  if (typeof currentSurahNumber === 'number' && typeof playCurrentSurah === 'function') {
    const n = currentSurahNumber + direction;
    if (n >= 1 && n <= 114) { currentSurahNumber = n; playCurrentSurah(); }
    return;
  }
  const title = document.getElementById('current-surah')?.textContent.trim();
  const items = [...document.querySelectorAll('li')].filter((li) => li.textContent.trim().startsWith('سورة'));
  const index = items.findIndex((li) => li.textContent.trim() === title);
  if (index !== -1) items[index + direction]?.click();
}

export function startMedia(reciterOf) {
  // الانتقال لصفحة أخرى يوقف الصوت، فنزيل الإشعار القديم
  state('none');

  const audio = () => document.querySelector('audio');
  const actions = {
    play: () => audio()?.play().catch(ignore),
    pause: () => audio()?.pause(),
    stop: () => { audio()?.pause(); state('none'); },
    nexttrack: () => step(1),
    previoustrack: () => step(-1),
    seekto: ({ seekTime }) => { if (audio() && seekTime != null) audio().currentTime = seekTime; },
  };
  for (const [action, handler] of Object.entries(actions)) {
    MediaSession.setActionHandler({ action }, handler)?.catch(ignore);
  }

  const on = (name, handler) => document.addEventListener(name, (event) => {
    if (event.target instanceof HTMLAudioElement) handler(event.target);
  }, true);

  const position = (player) => {
    if (!Number.isFinite(player.duration) || !player.duration) return;
    MediaSession.setPositionState({ duration: player.duration, position: player.currentTime, playbackRate: player.playbackRate }).catch(ignore);
  };

  on('playing', (player) => {
    const info = trackInfo(player.nhRemote && reciterOf(player.nhRemote));
    const track = `${info.artist}|${info.title}`;
    if (track !== lastTrack) {
      lastTrack = track;
      MediaSession.setMetadata({ ...info, artwork: artwork() }).catch(ignore);
    }
    state('playing');
    position(player);
  });
  // عند نهاية السورة نبقي الخدمة تعمل حتى تبدأ التالية
  on('pause', () => state('paused'));
  on('seeked', position);
  on('loadedmetadata', position);
  on('timeupdate', (player) => {
    if (Date.now() - lastPosition < 5000) return;
    lastPosition = Date.now();
    position(player);
  });
}
