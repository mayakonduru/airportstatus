
const airportSearch = document.getElementById('airport-search');

airportSearch.addEventListener('submit', async function(event) {
    event.preventDefault();

    const airportCode = document.getElementById('airport-code')
        .value.trim().toUpperCase();

    if (!/^[A-Z]{3}$/.test(airportCode)) {
        alert('Please enter a valid 3-letter airport code.');
        return;
    }

    try {
        const response = await fetch('/api/searches', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                airport_code: airportCode
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Unable to save airport search.');
        }

        window.location.href = `dashboard.html?airport=${encodeURIComponent(airportCode)}`;

    } catch (error) {
        console.error('Search error:', error);
        alert('Unable to save your airport search. Please try again.');
    }
});
async function loadRecentSearches() {
    const searchList = document.getElementById('recent-search-list');

    try {
        const response = await fetch('/api/searches');
        const result = await response.json();

        if (!response.ok) {
            throw new Error('Unable to load recent searches.');
        }

        searchList.innerHTML = '';

        const recentSearches = result.data.slice(0, 5);

        if (recentSearches.length === 0) {
            searchList.textContent = 'No recent searches yet.';
            return;
        }

        recentSearches.forEach(search => {
            const listItem = document.createElement('li');
            listItem.textContent = search.airport_code;
            searchList.appendChild(listItem);
        });

    } catch (error) {
        console.error('Error loading recent searches:', error);
        searchList.textContent = 'Unable to load recent searches.';
    }
}

loadRecentSearches();