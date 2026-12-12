AIRPORT STATUS

Project Description

Airport status is a web application made to make it easier to see when your flight will actually arrive or depart. 

Users can either search for an airport based on the 3-letter airport code or find a specific flight to get information such as departures, arrivals, delays, airline information, terminals, gates, an estimated/schedules times of rrival/departure. 

The application also has a chart showing how any flights are on time, delayed, or cancelled. It also has a map feature that shows you where the airport is so you can make sure you don't go to the wrong one. 


Target Browsers

It works best on a desktop or laptop. It is compatible with Google Chrome, Microsoft Edge, and Mozilla Firefox
Mobile Testing has not been fully explored.
Technologies used
- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- Supabase
- AviationStack API
- Chart.js
- Leaflet.js

Installation and Setup

1. Clone or download the project repository.
2. Open the project folder in Visual Studio Code.
3. Install the dependencies:
npm.cmd install
4. Create a .env file in the project root.
5. Add the required environment variables:
- AVIATIONSTACK_API_KEY
- SUPABASE_URL
- SUPABASE_KEY

6. Start the application:
node index.js

7. Open your browser and visit:
http://localhost:3000

Main Features
- Search for airports using three-letter airport codes. 
- View airport departures and arrivals
- View on-time, delayed, and cancelled flight numbers
- Search for individual flights by flight number. 
- View an interactive airport location map
- View delayed, on-time, and cancelled flights based on a chart
- Save and retrieve recent airport searches.

Developer Manual

See Developer Manual for a detailed installation instructions, API documentation, testing information. known issues, adn future plans. 
