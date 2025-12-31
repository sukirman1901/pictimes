const canvas = document.getElementById('editorCanvas');
const ctx = canvas.getContext('2d');
const fileInput = document.getElementById('imageInput');
const downloadBtn = document.getElementById('downloadBtn');
const placeholderState = document.getElementById('placeholderState');

// Inputs
const inputs = {
    datetime: document.getElementById('datetimeImg'),
    address1: document.getElementById('address1'),
    address2: document.getElementById('address2'),
    address3: document.getElementById('address3'),
    altitude: document.getElementById('altitude'),
    speed: document.getElementById('speed'),
    coords: document.getElementById('coords'),
    indexNum: document.getElementById('indexNum'),

    // Styling
    fontSize: document.getElementById('fontSize'),
    position: document.getElementById('position'),
    textColor: document.getElementById('textColor'),
    textColorHex: document.getElementById('textColorHex'),
    textShadow: document.getElementById('textShadow'),

    // Stats
    statsContainer: document.getElementById('imageStats'),
    resDisplay: document.getElementById('resDisplay'),
};

let currentImage = null;

// Initialize
function init() {
    // Set default datetime to now
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    inputs.datetime.value = now.toISOString().slice(0, 16);

    // Add event listeners to all inputs
    Object.values(inputs).forEach(input => {
        if (input) {
            input.addEventListener('input', () => {
                if (input === inputs.textColor) {
                    inputs.textColorHex.textContent = input.value;
                }
                draw();
            });
        }
    });
}

// Handle Image Upload
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            currentImage = img;
            placeholderState.style.display = 'none';
            downloadBtn.disabled = false;

            // Show stats
            inputs.statsContainer.classList.remove('hidden');
            inputs.resDisplay.textContent = `${img.naturalWidth} x ${img.naturalHeight} px`;

            draw();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
});


// Main Draw Function
function draw() {
    if (!currentImage) return;

    // 1. Setup Canvas Dimensions
    // Use natural dimensions to ensure full resolution
    canvas.width = currentImage.naturalWidth;
    canvas.height = currentImage.naturalHeight;

    // 2. Draw Base Image
    ctx.drawImage(currentImage, 0, 0);

    // 3. Configure Text Styles
    // Calculate relative font size based on image width to keep proportions
    // Base size on width=1000px, but allow user scaling
    const baseScale = canvas.width / 1000;
    const userScale = parseInt(inputs.fontSize.value) / 40; // Normalized around default 40
    const fontSize = 30 * baseScale * userScale; // 30px base size

    ctx.font = `${fontSize}px 'Inter', sans-serif`;
    ctx.fillStyle = inputs.textColor.value;

    // Shadow
    const shadowVal = parseInt(inputs.textShadow.value);
    if (shadowVal > 0) {
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = shadowVal * baseScale;
        ctx.shadowOffsetX = (shadowVal / 2) * baseScale;
        ctx.shadowOffsetY = (shadowVal / 2) * baseScale;
    } else {
        ctx.shadowColor = 'transparent';
    }

    // 4. Prepare Text Lines
    // Format date: "20 Mei 2022 14.09.07" style
    let dateStr = "";
    if (inputs.datetime.value) {
        const d = new Date(inputs.datetime.value);
        const day = d.getDate();
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
        const month = monthNames[d.getMonth()];
        const year = d.getFullYear();
        const hours = String(d.getHours()).padStart(2, '0');
        const mins = String(d.getMinutes()).padStart(2, '0');
        const secs = "00"; // Input doesn't usually give seconds, default or mock
        dateStr = `${day} ${month} ${year} ${hours}.${mins}`;
    }

    const lines = [];
    if (dateStr) lines.push(dateStr);
    if (inputs.coords.value) lines.push(inputs.coords.value); // Usually on same line as date in example, but we can wrap

    // Address block
    if (inputs.address1.value) lines.push(inputs.address1.value);
    if (inputs.address2.value) lines.push(inputs.address2.value);
    if (inputs.address3.value) lines.push(inputs.address3.value);

    // Data block
    if (inputs.altitude.value) lines.push(`Altitude:${inputs.altitude.value}`);
    if (inputs.speed.value) lines.push(`Speed:${inputs.speed.value}`);
    if (inputs.indexNum.value) lines.push(`Index number: ${inputs.indexNum.value}`);

    // 5. Position Logic
    const pos = inputs.position.value;
    const padding = 40 * baseScale;
    const lineHeight = fontSize * 1.2;

    let startX, startY, align;

    if (pos.includes('right')) {
        startX = canvas.width - padding;
        align = 'right';
    } else { // left
        startX = padding;
        align = 'left';
    }

    if (pos.includes('top')) {
        startY = padding + fontSize; // Start from top
    } else { // bottom
        // Calculate total height needed
        const totalHeight = lines.length * lineHeight;
        startY = canvas.height - padding - totalHeight + fontSize;
    }

    ctx.textAlign = align;

    // Draw Lines
    lines.forEach((line, index) => {
        // Special update for the first line in the example image: Date and Coords are sometimes mixed
        // But simply stacking them is fine for "simple platform"
        ctx.fillText(line, startX, startY + (index * lineHeight));
    });
}

// Download Handler
downloadBtn.addEventListener('click', () => {
    if (!currentImage) return;

    const link = document.createElement('a');
    link.download = 'timestamped_photo_' + Date.now() + '.jpg';
    // Use JPEG with 1.0 quality (max) to ensure high quality output for photos
    link.href = canvas.toDataURL('image/jpeg', 1.0);
    link.click();
});

// Auto Location (Geolocation API)
document.getElementById('autoLocateBtn').addEventListener('click', () => {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude, altitude, speed } = position.coords;

            // Format Coords
            const latDir = latitude >= 0 ? "N" : "S";
            const longDir = longitude >= 0 ? "E" : "W";
            inputs.coords.value = `${Math.abs(latitude).toFixed(4)}° ${latDir}, ${Math.abs(longitude).toFixed(4)}° ${longDir}`;

            // Altitude & Speed
            if (altitude) inputs.altitude.value = altitude.toFixed(1) + "m";
            if (speed) inputs.speed.value = (speed * 3.6).toFixed(1) + "km/h"; // m/s to km/h

            // Reverse Geocoding (using OpenStreetMap Nominatim - Free, no key needed for small client usage)
            try {
                const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                const data = await res.json();
                if (data.address) {
                    inputs.address1.value = data.address.road || data.address.suburb || "";
                    inputs.address2.value = data.address.city_district || data.address.city || data.address.county || "";
                    inputs.address3.value = data.address.state || data.address.country || "";
                }
            } catch (err) {
                console.error("Geocoding failed", err);
            }

            draw();
        });
    } else {
        alert("Geolocation is not supported by this browser.");
    }
});

// Start
init();

// --- Map Picker Logic ---
const modal = {
    overlay: document.getElementById('mapModal'),
    openBtn: document.getElementById('openMapBtn'),
    closeBtn: document.getElementById('closeMapBtn'),
    confirmBtn: document.getElementById('confirmMapBtn'),
    container: document.getElementById('mapContainer'),
    // Search elements
    searchInput: document.getElementById('mapSearchInput'),
    searchBtn: document.getElementById('mapSearchBtn'),
};

let map = null;
let currentMarker = null;
let selectedLocation = null;

// Open Map
modal.openBtn.addEventListener('click', () => {
    modal.overlay.classList.remove('hidden');

    // Init map if not already done
    if (!map) {
        // Default to Jakarta/Indonesia or 0,0 if unknown
        // We'll try to get current location first for map center, otherwise default
        const defaultLat = -6.2088;
        const defaultLng = 106.8456;

        map = L.map('mapContainer').setView([defaultLat, defaultLng], 13);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        // Remove default zoom control and add it to bottom right to avoid blocking search
        map.zoomControl.remove();
        L.control.zoom({
            position: 'bottomright'
        }).addTo(map);

        // Map Click Event
        map.on('click', async (e) => {
            const { lat, lng } = e.latlng;
            console.log("Picked:", lat, lng);

            // Move marker
            if (currentMarker) {
                currentMarker.setLatLng(e.latlng);
            } else {
                currentMarker = L.marker(e.latlng).addTo(map);
            }

            // Enable confirm button
            modal.confirmBtn.disabled = true;
            modal.confirmBtn.textContent = "Mengambil data alamat...";

            // Fetch Data
            try {
                const data = await reverseGeocode(lat, lng);
                selectedLocation = { lat, lng, address: data.address };

                modal.confirmBtn.disabled = false;
                modal.confirmBtn.textContent = "Gunakan Lokasi Ini";

                // Show popup
                currentMarker.bindPopup(data.display_name || "Lokasi Terpilih").openPopup();
            } catch (err) {
                console.error(err);
                modal.confirmBtn.textContent = "Gagal mengambil alamat";
            }
        });

        // Try to center on current location if available
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition((pos) => {
                map.setView([pos.coords.latitude, pos.coords.longitude], 15);
            });
        }
    } else {
        // Trigger resize event because map was hidden
        setTimeout(() => map.invalidateSize(), 100);
    }
});

// Close Map
modal.closeBtn.addEventListener('click', () => {
    modal.overlay.classList.add('hidden');
});

// Close on outside click
modal.overlay.addEventListener('click', (e) => {
    if (e.target === modal.overlay) {
        modal.overlay.classList.add('hidden');
    }
});

// Confirm Selection
modal.confirmBtn.addEventListener('click', () => {
    if (!selectedLocation) return;

    const { lat, lng, address } = selectedLocation;

    // Update Inputs
    const latDir = lat >= 0 ? "N" : "S";
    const longDir = lng >= 0 ? "E" : "W";
    inputs.coords.value = `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${longDir}`;

    if (address) {
        inputs.address1.value = address.road || address.suburb || address.village || "";
        inputs.address2.value = address.city_district || address.city || address.county || "";
        inputs.address3.value = address.state || address.country || "";
    } else {
        // Clear if API returns nothing specific? Or keep previous?
        // Let's keep separate logic or just fill available
    }

    // Close modal
    modal.overlay.classList.add('hidden');

    // Redraw
    draw();
});

// Search Map Functionality
async function performMapSearch() {
    const query = modal.searchInput.value.trim();
    if (!query) return;

    modal.searchBtn.disabled = true;
    modal.searchBtn.innerHTML = `<span>...</span>`; // Simple loading state

    try {
        // Use Nominatim Search API
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
        const results = await res.json();

        if (results && results.length > 0) {
            const first = results[0];
            const lat = parseFloat(first.lat);
            const lng = parseFloat(first.lon);

            // Move map
            map.setView([lat, lng], 16);

            // Trigger "click" logic to set marker and fetch details
            // We can reuse the reverseGeocode logic or just use this data
            // Let's mimic a click so standard logic runs
            map.fireEvent('click', {
                latlng: { lat, lng }
            });

        } else {
            alert("Lokasi tidak ditemukan. Coba kata kunci lain.");
        }

    } catch (err) {
        console.error("Search error:", err);
        alert("Gagal melakukan pencarian.");
    } finally {
        modal.searchBtn.disabled = false;
        modal.searchBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            Cari`;
    }
}

// Search Listeners
modal.searchBtn.addEventListener('click', performMapSearch);
modal.searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') performMapSearch();
});

// Reusable Geocode Function
async function reverseGeocode(lat, lng) {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
    return await res.json();
}
