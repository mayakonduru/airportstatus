AirportStatus Developer Manual
1. Project Overview

Airport status is a web application made to make it easier to see when your flight will actually arrive or depart. 

The application retrieves files information through the AviationStack API and stores recent airport searches using Supabase. 

2. Technologies and Dependencies

The project uses: 

- Node.js - JavaScript runtime. 
- Express.js - Backend web server. 
- Supabase - Database storage. 
- AviationStack API - Flight information provider. 
- Chart.js - Flight status visualization
- Leaflet.js - Interactive airport map
- HTML, CSS, JavaScript - Frontend development

3. Installation Instruction 

    1. Install Node.js
    2. Clone or download the AirportStatus repository
    3. Open the project folder in Visual Studio Code
    4. Open a terminal the project directory
    5. Install project dependencies: 
        - npm.cmd install
    6. Create a .env file in the root project directory 
    7. Add the following enviornment variables: 
        - AVIATIONSTACK_API_KEY
        - SUPABASE_URL
        - SUPABASE_KEY
Do not share or commit the env file withe the API keys in it

4. Running the Application
Start the Express server using: 
node index.js
After the server starts, open:
http://localhost:3000
To stop the server, press Ctrl + C in the terminal 

5. API Documentation
GET/api
- Checks if the server is running.

GET/api/searches
- Retrieves previously saved airport searches from Supabase

POST/api/searches
- Saves a new airport search to Supabase

GET/api/flights
- Retrieves airport flight information from AvaiationStack

Query Parameters: 
- Airport - Three-letter airport code. 
- direction - Either departure or arrival

Example: 
/api/flight-lookup?airport=BWI&flight=AA6979

6. Frontend Structure
    - index.html - Homepage and airport search. 
    - dashboard.html - Flight dashboard
    - about.html - About page
    - home.js - Home funcitionality
    - dashboard.js - Flight retrieval, flight lookup, the chart, the map
    - styles.css - The styling of the entire app

7. Testing
The following features should be tested: 
    1. Search for a valid airport code such as BWI or LAX
    2. Confirm the applicatoon redirects to the s=dashboard
    3. Confirm information such as arrivals and departures loads
    4. Swicth between arrivals and departures
    5. Verify flight status counts and the Chart.js visualization
    6. Verify the leaflet airpport map loads for all supposted airports listed in dashboard.js
    7. Search for a flight using its fliht number
    8. Confirm recent airport searches are saved and retrieved through Supabase. 
    9. Test invalid airport codes and missing flight information

8. Known Limitations
    I only have the free version of the AvaitationStack APi, so the avaibale data is limited to what is on the free plan. 

9. Future Improvements
    - Expand airport coordinate coverage
    - Improve flight status accuracy, have it reload when automatically when something changes
    - Make it compatible to mobile devices
    - Add additional flight filtering options. 

10. Deployment
The application is inteaded to be deployed using Vercel

Deployment requires configuring the appropriate enviornment varables and ensuring the backend API routes are compatible with the Vercel deployment enviornment. 