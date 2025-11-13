// JavaScript to update bus stop information in real-time

function updateBusStatus() {
    fetch('/api/bus-status')
        .then(response => response.json())
        .then(data => {
            // Update current stop
            const currentStopElement = document.querySelector('.current-stop-name');
            if (currentStopElement) {
                currentStopElement.textContent = data.current_stop;
                
                // Add driving class for styling
                if (data.is_driving) {
                    currentStopElement.classList.add('driving');
                } else {
                    currentStopElement.classList.remove('driving');
                }
            }
            
            // Update next stop
            const nextStopElement = document.querySelector('.next-stop-name');
            if (nextStopElement) {
                nextStopElement.textContent = data.next_stop;
            }
            
            // Update time remaining (optional - if you want to show countdown)
            const timeElement = document.querySelector('.time-remaining');
            if (timeElement) {
                const minutes = Math.floor(data.time_remaining / 60);
                const seconds = data.time_remaining % 60;
                timeElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
        })
        .catch(error => {
            console.error('Error fetching bus status:', error);
        });
}

// Update immediately on page load
updateBusStatus();

// Update every second
setInterval(updateBusStatus, 1000);

