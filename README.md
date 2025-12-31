# Pictimes 📸

**Pictimes** is a modern, privacy-focused web application that allows you to add professional timestamps and location data (GeoTags) to your photos. Built as a Progressive Web App (PWA), it works offline and directly on your device without uploading your photos to any external server.

![Pictimes Preview](./screenshot.png)
*(Note: Upload a screenshot of your app here)*

## ✨ Features

- **📸 Manual & Auto Timestamp**: Add correct dates and times to any photo (even old ones).
- **📍 Smart Location**: 
  - Auto-detect current location (GPS).
  - **Interactive Map Picker**: Choose any location worldwide using the built-in map.
  - Custom Address fields.
- **🎨 Full Customization**:
  - Drag and drop text placement (Coming soon).
  - Adjustable font size, colors, and shadows.
  - Toggle specific data points (Altitude, Speed, Index).
- **🚀 High Quality Output**: Exports images in original resolution with maximum JPEG quality.
- **📱 PWA Support**: Installable on iOS and Android. Works offline.
- **🔒 Privacy First**: All processing happens locally in your browser. No images are uploaded to the cloud.

## 🛠️ Tech Stack

- **Core**: Vanilla HTML5, CSS3, JavaScript (ES6+).
- **Mapping**: [Leaflet.js](https://leafletjs.com/) & [OpenStreetMap](https://www.openstreetmap.org/).
- **Geocoding**: [Nominatim API](https://nominatim.org/).
- **Styling**: Modern CSS Variables, Flexbox, Glassmorphism design.

## 🚀 How to Run

### Option 1: Live Server (Recommended)
Since this is a PWA, it's best served over HTTP/HTTPS.

1. Clone the repository.
   ```bash
   git clone https://github.com/yourusername/pictimes.git
   ```
2. Navigate to the folder.
   ```bash
   cd pictimes
   ```
3. Run a local server (e.g., using Python).
   ```bash
   python3 -m http.server 8080
   ```
4. Open `http://localhost:8080` in your browser.

### Option 2: Direct Open
You can simply double-click `index.html` to open it in your browser. *Note: Geolocation and Map features might be restricted by some browsers when opening local files directly.*

## 📱 Installing as App (Mobile)

1. Open the website on your mobile browser (Chrome/Safari).
2. Tap the **Share** button (iOS) or **Menu** button (Android).
3. Select **"Add to Home Screen"**.
4. Launch **Pictimes** from your home screen for a full-screen experience.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

Developed with ❤️ by [Your Name]
