const API_URL = 'https://api.freeapi.app/api/v1/public/youtube/videos';

async function fetchVideos() {
    const loadingEl = document.getElementById('loading');
    const errorEl = document.getElementById('error');
    const videoGridEl = document.getElementById('videoGrid');

    loadingEl.classList.remove('hidden');
    errorEl.classList.add('hidden');
    videoGridEl.innerHTML = '';

    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch videos');
        
        const data = await response.json();
        const videos = data.data?.data?.map(item => item.items) || [];

        loadingEl.classList.add('hidden');
        renderVideos(videos);
    } catch (error) {
        console.error('Error fetching videos:', error);
        loadingEl.classList.add('hidden');
        errorEl.classList.remove('hidden');
    }
}

function renderVideos(videos) {
    const videoGridEl = document.getElementById('videoGrid');
    
    videoGridEl.innerHTML = videos.map(video => {
        const snippet = video.snippet;
        const statistics = video.statistics;
        const contentDetails = video.contentDetails;
        
        return `
            <div class="video-card group cursor-pointer">
                <div class="relative aspect-video rounded-2xl overflow-hidden bg-gray-100 mb-4">
                    <img 
                        src="${snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || ''}" 
                        alt="${snippet.title}"
                        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div class="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-medium px-2 py-1 rounded-md">
                        ${formatDuration(contentDetails?.duration)}
                    </div>
                </div>
                <div class="flex gap-3">
                    <div class="flex-shrink-0">
                        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center text-white font-semibold text-sm">
                            ${snippet.channelTitle ? snippet.channelTitle.charAt(0).toUpperCase() : 'C'}
                        </div>
                    </div>
                    <div class="flex-1 min-w-0">
                        <h3 class="font-semibold text-gray-900 line-clamp-2 mb-1 leading-tight">
                            ${snippet.title}
                        </h3>
                        <p class="text-sm text-gray-500 mb-1 truncate">
                            ${snippet.channelTitle}
                        </p>
                        <div class="flex items-center gap-2 text-sm text-gray-500">
                            <span>${formatViews(statistics?.viewCount)} views</span>
                            <span>•</span>
                            <span>${formatDate(snippet.publishedAt)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function formatDuration(duration) {
    if (!duration) return '0:00';
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return '0:00';
    
    const hours = parseInt(match[1] || 0);
    const minutes = parseInt(match[2] || 0);
    const seconds = parseInt(match[3] || 0);
    
    if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    } else {
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}

function formatViews(views) {
    if (!views) return '0';
    const numViews = parseInt(views, 10);
    if (numViews >= 1000000) {
        return (numViews / 1000000).toFixed(1) + 'M';
    } else if (numViews >= 1000) {
        return (numViews / 1000).toFixed(1) + 'K';
    }
    return numViews.toString();
}

function formatDate(dateString) {
    if (!dateString) return 'Unknown date';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    if (days < 365) return `${Math.floor(days / 30)} months ago`;
    return `${Math.floor(days / 365)} years ago`;
}

// Initialize
fetchVideos();
