const params = new URLSearchParams(window.location.search);
const airportCode = params.get("airport");

const airportName = document.getElementById("airport-name");
const dashboardMessage = document.getElementById("dashboard-message");
const flightList = document.getElementById("flight-list");
const flightDirection = document.getElementById("flight-direction");

const onTimeCount = document.getElementById("on-time");
const delayedCount = document.getElementById("delayed");
const cancelledCount = document.getElementById("cancelled");


const airportCoordinates = {
    BWI: [39.1754, -76.6684],
    IAD: [38.9531, -77.4565],
    DCA: [38.8512, -77.0402],
    JFK: [40.6413, -73.7781],
    LAX: [33.9416, -118.4085],
    ORD: [41.9742, -87.9073],
    ATL: [33.6407, -84.4277],
    SFO: [37.6213, -122.3790],
    MIA: [25.7959, -80.2870],
    BOS: [42.3656, -71.0096],
    DFW: [32.8998, -97.0403],
    SEA: [47.4502, -122.3088],
    DEN: [39.8561, -104.6737],
    MCO: [28.4312, -81.3081]
};

let airportMap;

function loadAirportMap() {
    const coordinates = airportCoordinates[airportCode];
    const mapContainer = document.getElementById("airport-map");

    if (!coordinates) {
        mapContainer.textContent =
            "Map coordinates are not available for this airport yet.";
        return;
    }

    if (airportMap) {
        airportMap.remove();
    }

    airportMap = L.map("airport-map").setView(coordinates, 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(airportMap);

    L.marker(coordinates)
        .addTo(airportMap)
        .bindPopup(`${airportCode} Airport`)
        .openPopup();
}


let flightStatusChart;

function updateFlightChart(onTime, delayed, cancelled) {
    const chartCanvas = document.getElementById("flight-status-chart");

    if (!chartCanvas) {
        return;
    }

    if (flightStatusChart) {
        flightStatusChart.destroy();
    }

    flightStatusChart = new Chart(chartCanvas, {
        type: "doughnut",
        data: {
            labels: ["On Time", "Delayed", "Cancelled"],
            datasets: [{
                label: "Number of Flights",
                data: [onTime, delayed, cancelled],
                backgroundColor: [
                    "#28a745",
                    "#ffc107",
                    "#dc3545"
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

function formatFlightTime(time, timezone) {
    if (!time) {
        return "Not available";
    }

    const date = new Date(time);

    if (isNaN(date.getTime())) {
        return "Not available";
    }

    return new Intl.DateTimeFormat("en-US", {
        timeZone: timezone || "UTC",
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short"
    }).format(date);
}


function getFlightStatus(flight, direction) {
    const location = direction === "departure"
        ? flight.departure
        : flight.arrival;

    const status = flight.flight_status?.toLowerCase();
    const delay = Number(location?.delay) || 0;

    if (status === "cancelled") {
        return {
            label: "Cancelled",
            className: "cancelled"
        };
    }

    if (status === "delayed" || delay > 0) {
        return {
            label: "Delayed",
            className: "delayed"
        };
    }

    return {
        label: "On Time",
        className: "on-time"
    };
}


if (!airportCode) {
    airportName.textContent =
        "No airport selected. Please return home and search.";

    dashboardMessage.textContent = "No airport selected.";
} else {
    airportName.textContent = `Flight information for ${airportCode}`;

    loadAirportMap();
    loadFlights();
}

async function loadFlights() {
    const direction = flightDirection.value;

    dashboardMessage.textContent = "Loading flights...";
    flightList.innerHTML = "";

    try {
        const response = await fetch(
            `/api/flights?airport=${encodeURIComponent(airportCode)}&direction=${direction}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to retrieve flights.");
        }

        const flights = result.data || [];

        
        if (flights.length === 0) {
            dashboardMessage.textContent =
                `No flight information is currently available for ${airportCode}. Please check the airport code and try again.`;

            onTimeCount.textContent = "0";
            delayedCount.textContent = "0";
            cancelledCount.textContent = "0";

            updateFlightChart(0, 0, 0);
            return;
        }

        let onTime = 0;
        let delayed = 0;
        let cancelled = 0;

        flights.forEach(flight => {
            const flightStatus = getFlightStatus(flight, direction);

            if (flightStatus.label === "Cancelled") {
                cancelled++;
            } else if (flightStatus.label === "Delayed") {
                delayed++;
            } else {
                onTime++;
            }
        });

    
        onTimeCount.textContent = onTime;
        delayedCount.textContent = delayed;
        cancelledCount.textContent = cancelled;

        updateFlightChart(onTime, delayed, cancelled);

        dashboardMessage.textContent = `Found ${flights.length} flights.`;

        
        flights.forEach(flight => {
            const card = document.createElement("div");
            card.className = "flight-card";

            const flightLocation = direction === "departure"
                ? flight.departure
                : flight.arrival;

            const flightStatus = getFlightStatus(flight, direction);

            const terminal = flightLocation?.terminal;
            const gate = flightLocation?.gate;
            const delayMinutes = Number(flightLocation?.delay) || 0;

            const scheduledDate = flightLocation?.scheduled
                ? new Date(flightLocation.scheduled)
                : null;

            let estimatedDate = flightLocation?.estimated
                ? new Date(flightLocation.estimated)
                : null;

            if (
                delayMinutes > 0 &&
                scheduledDate &&
                (
                    !estimatedDate ||
                    estimatedDate.getTime() === scheduledDate.getTime()
                )
            ) {
                estimatedDate = new Date(
                    scheduledDate.getTime() + delayMinutes * 60000
                );
            }

            const scheduledTime = formatFlightTime(
                scheduledDate,
                flightLocation?.timezone
            );

            const estimatedTime = formatFlightTime(
                estimatedDate,
                flightLocation?.timezone
            );

            card.innerHTML = `
                <h3>${flight.airline?.name || "Unknown Airline"}</h3>
                <p><strong>Flight:</strong> ${flight.flight?.iata || "N/A"}</p>
                <p><strong>Status:</strong>
                    <span class="status ${flightStatus.className}">
                        ${flightStatus.label}
                    </span>
                </p>
                <p><strong>Terminal:</strong> ${terminal || "Not available"}</p>
                <p><strong>Gate:</strong> ${gate || "Not available"}</p>
                <p><strong>Scheduled:</strong> ${scheduledTime}</p>
                <p><strong>Estimated:</strong> ${estimatedTime}</p>
                ${delayMinutes > 0 ? `<p><strong>Delay:</strong> ${delayMinutes} minutes</p>` : ""}
            `;

            flightList.appendChild(card);
        });

    } catch (error) {
        console.error("Flight loading error:", error);
        dashboardMessage.textContent = error.message;

        onTimeCount.textContent = "0";
        delayedCount.textContent = "0";
        cancelledCount.textContent = "0";

        updateFlightChart(0, 0, 0);
    }
}


flightDirection.addEventListener("change", loadFlights);


const flightLookupForm = document.getElementById("flight-lookup-form");
const flightNumberInput = document.getElementById("flight-number");
const flightLookupResult = document.getElementById("flight-lookup-result");

flightLookupForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const flightNumber = flightNumberInput.value.trim().toUpperCase();

    if (!flightNumber) {
        flightLookupResult.textContent = "Please enter a flight number.";
        return;
    }

    flightLookupResult.textContent = "Searching for flight...";

    try {
        const response = await fetch(
            `/api/flight-lookup?airport=${encodeURIComponent(airportCode)}&flight=${encodeURIComponent(flightNumber)}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to find flight.");
        }

        const flights = result.data || [];

        flightLookupResult.innerHTML = "";

        if (flights.length === 0) {
            flightLookupResult.textContent =
                `No matching flights found at ${airportCode}.`;
            return;
        }

        flights.forEach(flight => {
            const location = flight.departure?.iata === airportCode
                ? flight.departure
                : flight.arrival;

            const direction = flight.departure?.iata === airportCode
                ? "Departure"
                : "Arrival";

            const status = getFlightStatus(
                flight,
                direction.toLowerCase()
            );

            const card = document.createElement("div");
            card.className = "flight-card";

            const title = document.createElement("h3");
            title.textContent = flight.airline?.name || "Unknown Airline";

            const number = document.createElement("p");
            number.textContent = `Flight: ${flight.flight?.iata || "N/A"}`;

            const flightType = document.createElement("p");
            flightType.textContent = `${direction} at ${airportCode}`;

            const statusText = document.createElement("p");
            statusText.textContent = "Status: ";

            const badge = document.createElement("span");
            badge.className = `status ${status.className}`;
            badge.textContent = status.label;

            statusText.appendChild(badge);

            const gate = document.createElement("p");
            gate.textContent = `Gate: ${location?.gate || "Not available"}`;

            const terminal = document.createElement("p");
            terminal.textContent =
                `Terminal: ${location?.terminal || "Not available"}`;

            const scheduled = document.createElement("p");
            scheduled.textContent = `Scheduled: ${formatFlightTime(
                location?.scheduled,
                location?.timezone
            )}`;

            const estimated = document.createElement("p");
            estimated.textContent = `Estimated: ${formatFlightTime(
                location?.estimated,
                location?.timezone
            )}`;

            card.append(
                title,
                number,
                flightType,
                statusText,
                terminal,
                gate,
                scheduled,
                estimated
            );

            flightLookupResult.appendChild(card);
        });

    } catch (error) {
        console.error("Flight lookup error:", error);
        flightLookupResult.textContent = error.message;
    }
});
