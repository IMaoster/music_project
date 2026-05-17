// ==================  DOM 缓存  ==================
const body          = document.getElementById('body');
const audio         = document.getElementById('audioTag');
const musicTitle    = document.getElementById('music-title');
const recordImg     = document.getElementById('record-img');
const author        = document.getElementById('author-name');
const progress      = document.getElementById('progress');
const progressTotal = document.getElementById('progress-total');
const playedTime    = document.getElementById('playedTime');
const audioTime     = document.getElementById('audioTime');
const mode          = document.getElementById('playMode');
const skipForward   = document.getElementById('skipForward');
const pause         = document.getElementById('playPause');
const skipBackward  = document.getElementById('skipBackward');
const volume        = document.getElementById('volume');
const volumeTogger  = document.getElementById('volumn-togger');
const listBtn       = document.getElementById('list');
const speed         = document.getElementById('speed');
const MV            = document.getElementById('MV');
const closeList     = document.getElementById('close-list');
const musicList     = document.getElementById('music-list');

// ==================  数据  ==================
const musicData = [
    ['唯一', 'G.E.M.邓紫棋'],
    ['打火机', 'Penny'],
    ['爱情讯息', '郭静'],
    ['特别的人', '方大同']
];
let musicId = 0;        // 当前播放索引
let modeId  = 1;        // 1 顺序  2 列表循环  3 随机

// ==================  工具函数  ==================
function transTime(sec) {
    if (isNaN(sec) || sec === Infinity) return "00:00";
    const h = Math.floor(sec / 3600);
    const m = Math.floor(sec % 3600 / 60);
    const s = Math.floor(sec % 60);
    return h > 0
        ? `${pad(h)}:${pad(m)}:${pad(s)}`
        : `${pad(m)}:${pad(s)}`;
}
function pad(n) {
    return n.toString().padStart(2, '0');
}

// ==================  监听元数据  ==================
audio.addEventListener('loadedmetadata', () => {
    audioTime.textContent = transTime(audio.duration);
});
audio.addEventListener('emptied', () => {
    audioTime.textContent = "00:00";
});

// ==================  进度条  ==================
audio.addEventListener('timeupdate', () => {
    const percent = audio.currentTime / audio.duration;
    progress.style.width = (percent * 100).toFixed(2) + '%';
    playedTime.textContent = transTime(audio.currentTime);
});
progressTotal.addEventListener('mousedown', e => {
    if (!audio.paused || audio.currentTime) {
        const rect = progressTotal.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        audio.currentTime = percent * audio.duration;
    }
});

// ==================  播放/暂停  ==================
pause.onclick = () => {
    if (audio.paused) {
        audio.play();
        rotateRecord();
        pause.classList.replace('icon-play', 'icon-pause');
    } else {
        audio.pause();
        rotateRecordStop();
        pause.classList.replace('icon-pause', 'icon-play');
    }
};

// ==================  列表展开/收起  ==================
listBtn.addEventListener('click', () => {
    musicList.classList.remove('list-card-hide');
    musicList.classList.add('list-card-show');
    musicList.style.display = 'flex';
    closeList.style.display = 'flex';
});
closeList.addEventListener('click', () => {
    musicList.classList.replace('list-card-show', 'list-card-hide');
    closeList.style.display = 'none';
});

// ==================  初始化音乐  ==================
function initMusic() {
    audio.src = `mp3/music${musicId}.mp3`;
    audio.load();
    recordImg.style.backgroundImage = `url('img/record${musicId}.jpg')`;
    body.style.backgroundImage      = `url('img/bg${musicId}.png')`;
    musicTitle.textContent = musicData[musicId][0];
    author.textContent     = musicData[musicId][1];
    audio.onended = handleEnded;
    playedTime.textContent = "00:00";
    // audioTime 显示会在 loadedmetadata 时赋值
}
initMusic();

// ==================  播放并初始化  ==================
function initAndPlay() {
    initMusic();
    audio.play();
    rotateRecord();
    pause.classList.replace('icon-play', 'icon-pause');
}

// ==================  播放模式 & 自动下一首  ==================
function handleEnded() {
    if (modeId === 2) {          // 列表循环
        musicId = (musicId + 1) % musicData.length;
    } else if (modeId === 3) {   // 随机
        let old = musicId;
        do { musicId = Math.floor(Math.random() * musicData.length); } while (musicId === old);
    }
    initAndPlay();
}
mode.addEventListener('click', () => {
    modeId = modeId > 2 ? 1 : modeId + 1;
    mode.style.backgroundImage = `url('img/mode${modeId}.png')`;
});

// ==================  上下首  ==================
skipForward.addEventListener('click', () => {
    musicId = (musicId - 1 + musicData.length) % musicData.length;
    initAndPlay();
});
skipBackward.addEventListener('click', () => {
    musicId = (musicId + 1) % musicData.length;
    initAndPlay();
});

// ==================  倍速  ==================
speed.addEventListener('click', () => {
    const rates = [1, 1.5, 2, 0.5];
    const texts = ['1.0X', '1.5X', '2.0X', '0.5X'];
    let i = rates.indexOf(audio.playbackRate) + 1;
    if (i === rates.length) i = 0;
    audio.playbackRate = rates[i];
    speed.textContent = texts[i];
});

// ==================  音量  ==================
let lastVolume = 0.7;
volumeTogger.addEventListener('input', () => {
    audio.volume = volumeTogger.value / 100;
    if (audio.volume > 0) lastVolume = audio.volume;
});
volume.addEventListener('click', () => {
    if (audio.volume === 0) {
        audio.volume = lastVolume;
        volumeTogger.value = lastVolume * 100;
    } else {
        lastVolume = audio.volume;
        audio.volume = 0;
        volumeTogger.value = 0;
    }
});

// ==================  MV ：打开即暂停音乐  ==================
MV.addEventListener('click', () => {
    sessionStorage.setItem('musicId', musicId);
    window.open('video.html');
    audio.pause();
    pause.classList.replace('icon-pause', 'icon-play');
    rotateRecordStop();
});

// ==================  列表点击切歌  ==================
musicData.forEach((_, idx) => {
    document.getElementById(`music${idx}`).addEventListener('click', () => {
        musicId = idx;
        initAndPlay();
    });
});

// ==================  唱片旋转  ==================
function rotateRecord() {
    recordImg.style.animationPlayState = 'running';
}
function rotateRecordStop() {
    recordImg.style.animationPlayState = 'paused';
}