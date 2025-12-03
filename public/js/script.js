const socket = io();

// Initialize map centered on Pakistan
const map = L.map("map").setView([31.5204, 74.3587], 16);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "MBN"
}).addTo(map);

const markers = {};

if(navigator.geolocation){
    navigator.geolocation.watchPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            
            // Randomize real GPS data slightly for testing on localhost
            const offsetLat = latitude + (Math.random() - 0.5) * 0.002;
            const offsetLng = longitude + (Math.random() - 0.5) * 0.002;

            socket.emit("send-location", { latitude: offsetLat, longitude: offsetLng });
            map.setView([offsetLat, offsetLng], 16);
        },
        (error) => {
            console.error(error);
            
            // --- FIX IS HERE ---
            // We add random numbers to the FALLBACK location too
            const baseLat = 31.5204; 
            const baseLng = 74.3587;
            
            // Create a unique position for this tab
            const lat = baseLat + (Math.random() - 0.5) * 0.005; // Random shift
            const lng = baseLng + (Math.random() - 0.5) * 0.005; // Random shift
            
            map.setView([lat, lng], 16);
            socket.emit("send-location", { latitude: lat, longitude: lng });
        },
        {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0,
        }
    );
}

socket.on("receive-location", (data) => {
    const { id, latitude, longitude } = data;
    
    if(markers[id]){
        markers[id].setLatLng([latitude, longitude]);
    }
    else{
        markers[id] = L.marker([latitude, longitude]).addTo(map);
    }
});

socket.on("user-disconnected", (id) => {
    if (markers[id]){
        map.removeLayer(markers[id]);
        delete markers[id];
    }
});