// Bus Route Visualization with Oval Road and Moving Bus

const busStops = [
    "The James",
    "James Cabell Library",
    "Monroe",
    "The commons",
    "NPC",
    "Siegle Center"
];

// Create oval path for bus route
function createOvalPath(width, height, padding = 80) {
    const centerX = width / 2;
    const centerY = height / 2;
    const radiusX = (width - padding * 2) / 2;
    const radiusY = (height - padding * 2) / 2;
    
    // Create elliptic path
    const path = `M ${centerX},${padding} 
                  A ${radiusX} ${radiusY} 0 0 1 ${width - padding},${centerY}
                  A ${radiusX} ${radiusY} 0 0 1 ${centerX},${height - padding}
                  A ${radiusX} ${radiusY} 0 0 1 ${padding},${centerY}
                  A ${radiusX} ${radiusY} 0 0 1 ${centerX},${padding} Z`;
    
    return { path, centerX, centerY, radiusX, radiusY };
}

// Get position on oval path for a given stop index (0-5)
function getStopPosition(index, totalStops, centerX, centerY, radiusX, radiusY) {
    // Distribute stops evenly around oval
    const angle = (index / totalStops) * Math.PI * 2 - Math.PI / 2; // Start from top
    const x = centerX + radiusX * Math.cos(angle);
    const y = centerY + radiusY * Math.sin(angle);
    return { x, y, angle };
}

// Get position on path between two stops (0.0 to 1.0)
function getPositionOnPath(fromStop, toStop, progress, totalStops, centerX, centerY, radiusX, radiusY) {
    const fromAngle = (fromStop / totalStops) * Math.PI * 2 - Math.PI / 2;
    const toAngle = (toStop / totalStops) * Math.PI * 2 - Math.PI / 2;
    
    // Handle wrap-around
    let angleDiff = toAngle - fromAngle;
    if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    
    const currentAngle = fromAngle + angleDiff * progress;
    const x = centerX + radiusX * Math.cos(currentAngle);
    const y = centerY + radiusY * Math.sin(currentAngle);
    
    return { x, y, angle: currentAngle };
}

// Initialize route visualization
function initBusRoute() {
    const container = document.getElementById('bus-route-map');
    if (!container) return;
    
    const width = 800;
    const height = 600;
    
    // Create SVG
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.id = 'route-svg';
    container.appendChild(svg);
    
    const { centerX, centerY, radiusX, radiusY } = createOvalPath(width, height);
    
    // Draw oval road (thick path)
    const road = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const { path } = createOvalPath(width, height);
    road.setAttribute('d', path);
    road.setAttribute('fill', '#333');
    road.setAttribute('stroke', '#ffcc00');
    road.setAttribute('stroke-width', '20');
    road.setAttribute('opacity', '0.8');
    svg.appendChild(road);
    
    // Draw center lane markings
    const laneMarkings = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    laneMarkings.setAttribute('d', path);
    laneMarkings.setAttribute('fill', 'none');
    laneMarkings.setAttribute('stroke', '#fff');
    laneMarkings.setAttribute('stroke-width', '2');
    laneMarkings.setAttribute('stroke-dasharray', '10,5');
    svg.appendChild(laneMarkings);
    
    // Draw buildings and labels for each stop
    const buildingsGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    buildingsGroup.id = 'buildings';
    
    busStops.forEach((stop, index) => {
        const { x, y, angle } = getStopPosition(index, busStops.length, centerX, centerY, radiusX, radiusY);
        
        // Building (positioned outside the oval)
        const buildingX = centerX + (radiusX + 60) * Math.cos(angle);
        const buildingY = centerY + (radiusY + 60) * Math.sin(angle);
        
        // Building shape
        const building = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        building.setAttribute('x', buildingX - 30);
        building.setAttribute('y', buildingY - 40);
        building.setAttribute('width', '60');
        building.setAttribute('height', '50');
        building.setAttribute('fill', '#8B7355');
        building.setAttribute('stroke', '#654321');
        building.setAttribute('stroke-width', '2');
        buildingsGroup.appendChild(building);
        
        // Windows
        for (let i = 0; i < 3; i++) {
            const window = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            window.setAttribute('x', buildingX - 20 + i * 15);
            window.setAttribute('y', buildingY - 30);
            window.setAttribute('width', '8');
            window.setAttribute('height', '10');
            window.setAttribute('fill', '#FFD700');
            buildingsGroup.appendChild(window);
        }
        
        // Stop label
        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('x', buildingX);
        label.setAttribute('y', buildingY + 25);
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('font-size', '12');
        label.setAttribute('font-weight', 'bold');
        label.setAttribute('fill', '#333');
        label.textContent = stop;
        buildingsGroup.appendChild(label);
        
        // Stop marker on road
        const marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        marker.setAttribute('cx', x);
        marker.setAttribute('cy', y);
        marker.setAttribute('r', '8');
        marker.setAttribute('fill', '#cc0000');
        marker.setAttribute('stroke', '#fff');
        marker.setAttribute('stroke-width', '2');
        marker.classList.add('stop-marker');
        marker.dataset.stopIndex = index;
        buildingsGroup.appendChild(marker);
    });
    
    svg.appendChild(buildingsGroup);
    
    // Create bus icon group
    const busGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    busGroup.id = 'bus-icon';
    
    // Bus body (yellow rectangle)
    const busBody = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    busBody.setAttribute('x', '-30');
    busBody.setAttribute('y', '-15');
    busBody.setAttribute('width', '60');
    busBody.setAttribute('height', '30');
    busBody.setAttribute('fill', '#FFD700');
    busBody.setAttribute('stroke', '#000');
    busBody.setAttribute('stroke-width', '2');
    busBody.setAttribute('rx', '5');
    busGroup.appendChild(busBody);
    
    // Bus windows
    for (let i = 0; i < 3; i++) {
        const window = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        window.setAttribute('x', -25 + i * 12);
        window.setAttribute('y', '-10');
        window.setAttribute('width', '8');
        window.setAttribute('height', '8');
        window.setAttribute('fill', '#87CEEB');
        busGroup.appendChild(window);
    }
    
    // Bus wheels
    const wheel1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    wheel1.setAttribute('cx', '-15');
    wheel1.setAttribute('cy', '12');
    wheel1.setAttribute('r', '5');
    wheel1.setAttribute('fill', '#4169E1');
    wheel1.setAttribute('stroke', '#000');
    wheel1.setAttribute('stroke-width', '2');
    busGroup.appendChild(wheel1);
    
    const wheel2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    wheel2.setAttribute('cx', '15');
    wheel2.setAttribute('cy', '12');
    wheel2.setAttribute('r', '5');
    wheel2.setAttribute('fill', '#4169E1');
    wheel2.setAttribute('stroke', '#000');
    wheel2.setAttribute('stroke-width', '2');
    busGroup.appendChild(wheel2);
    
    svg.appendChild(busGroup);
    
    // Store dimensions for later use
    window.routeData = { centerX, centerY, radiusX, radiusY, width, height };
    
    // Initial position
    updateBusPosition(0, 0, 0, false);
}

// Update bus position based on current and next stop
function updateBusPosition(currentStopIndex, nextStopIndex, timeRemaining, isDriving, maxTime = 10) {
    const busGroup = document.getElementById('bus-icon');
    if (!busGroup || !window.routeData) return;
    
    const { centerX, centerY, radiusX, radiusY } = window.routeData;
    const totalStops = busStops.length;
    
    let x, y, angle;
    
    if (isDriving) {
        // Bus is driving - calculate progress between stops
        const progress = 1 - (timeRemaining / maxTime); // maxTime is driving duration
        const clampedProgress = Math.max(0, Math.min(1, progress));
        const pos = getPositionOnPath(currentStopIndex, nextStopIndex, clampedProgress, totalStops, centerX, centerY, radiusX, radiusY);
        x = pos.x;
        y = pos.y;
        angle = pos.angle;
    } else {
        // Bus is at a stop
        const pos = getStopPosition(currentStopIndex, totalStops, centerX, centerY, radiusX, radiusY);
        x = pos.x;
        y = pos.y;
        angle = pos.angle;
    }
    
    // Update bus position and rotation
    busGroup.setAttribute('transform', `translate(${x}, ${y}) rotate(${(angle * 180 / Math.PI) + 90})`);
    
    // Highlight current stop marker
    document.querySelectorAll('.stop-marker').forEach((marker, idx) => {
        if (idx === currentStopIndex) {
            marker.setAttribute('fill', '#cc0000');
            marker.setAttribute('r', '10');
        } else if (idx === nextStopIndex && isDriving) {
            marker.setAttribute('fill', '#ff6600');
            marker.setAttribute('r', '9');
        } else {
            marker.setAttribute('fill', '#666');
            marker.setAttribute('r', '8');
        }
    });
}

// Enhanced bus status update to include route visualization
function updateBusRouteVisualization() {
    if (!window.routeData) return; // Route not initialized yet
    
    fetch('/api/bus-status')
        .then(response => response.json())
        .then(data => {
            const currentStop = data.current_stop;
            const nextStop = data.next_stop;
            const isDriving = data.is_driving;
            const timeRemaining = data.time_remaining;
            
            let fromIndex, toIndex;
            
            if (isDriving) {
                // Bus is driving - coming from previous stop, going to nextStop
                toIndex = busStops.findIndex(s => s === nextStop);
                if (toIndex === -1) toIndex = 0;
                // Previous stop is the one before nextStop in the cycle
                fromIndex = (toIndex - 1 + busStops.length) % busStops.length;
            } else {
                // Bus is at a stop - currentStop is where it is, nextStop is where it's going
                fromIndex = busStops.findIndex(s => s === currentStop);
                if (fromIndex === -1) fromIndex = 0;
                toIndex = busStops.findIndex(s => s === nextStop);
                if (toIndex === -1) toIndex = (fromIndex + 1) % busStops.length;
            }
            
            const maxTime = isDriving ? 5 : 10; // 5 sec driving, 10 sec at stop
            updateBusPosition(fromIndex, toIndex, timeRemaining, isDriving, maxTime);
        })
        .catch(error => {
            console.error('Error updating bus route:', error);
        });
}

// Scroll animation trigger
function setupScrollAnimation() {
    const mapSection = document.getElementById('bus-route-section');
    if (!mapSection) return;
    
    let hasInitialized = false;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                mapSection.classList.add('animate');
                
                if (!hasInitialized) {
                    hasInitialized = true;
                    // Initialize route visualization
                    initBusRoute();
                    
                    // Wait a bit for SVG to render, then start updating
                    setTimeout(() => {
                        updateBusRouteVisualization();
                        // Update bus position every 500ms
                        setInterval(updateBusRouteVisualization, 500);
                    }, 100);
                }
            }
        });
    }, { threshold: 0.2 });
    
    observer.observe(mapSection);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    setupScrollAnimation();
});

