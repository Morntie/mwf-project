function updateDateTime() {
    const date = new Date();
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: true };
    document.getElementById('date-time').textContent = date.toLocaleString('en-US', options);
}
setInterval(updateDateTime, 1000); // Update every second


