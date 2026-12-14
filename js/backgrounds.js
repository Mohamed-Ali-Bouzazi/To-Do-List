const showNewPhoto = (layer) => {
    const { width, height } = layer.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2, 2400 / Math.max(width, height));
    const seed = Math.random().toString(36).slice(2, 10);
    const url = `https://picsum.photos/seed/${seed}/${Math.round(width * scale)}/${Math.round(height * scale)}`;

    layer.dataset.request = seed;

    const show = (source) => {
        if (layer.dataset.request !== seed) return;
        layer.style.backgroundImage = `url("${source}")`;
        layer.classList.add("ready");
    };

    const showFallback = () => {
        if (!layer.classList.contains("ready")) show(layer.dataset.fallback);
    };

    const timer = setTimeout(showFallback, 6000);
    const image = new Image();
    image.onload = () => {
        clearTimeout(timer);
        show(url);
    };
    image.onerror = () => {
        clearTimeout(timer);
        showFallback();
    };
    image.src = url;
};

const showNewPhotos = () => document.querySelectorAll(".photo").forEach(showNewPhoto);

showNewPhotos();
