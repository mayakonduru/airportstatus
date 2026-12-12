const express = require("express");
const dotenv = require("dotenv");
const { createClient } = require("@supabase/supabase-js");

dotenv.config();
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
);
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));


app.get("/api", (req, res) => {
    res.json({
        message: "AirportStatus backend is running!"
    });
});


app.get("/api/searches", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("airport_searches")
            .select("*")
            .order("searched_at", { ascending: false });

        if (error) {
            throw error;
        }

        res.json({
            success: true,
            data: data
        });

    } catch (error) {
        console.error("Supabase error:", error.message);
        res.status(500).json({
            error: "Unable to retrieve airport searches."
        });
    }
});

app.post("/api/searches", async (req, res) => {
    try {
        const { airport_code } = req.body;

        if (!airport_code || !/^[A-Z]{3}$/.test(airport_code)) {
            return res.status(400).json({
                error: "Please provide a valid three-letter airport code."
            });
        }

        const { data, error } = await supabase
            .from("airport_searches")
            .insert([
                { airport_code: airport_code }
            ])
            .select();

        if (error) {
            throw error;
        }

        res.status(201).json({
            success: true,
            message: "Airport search saved successfully!",
            data: data
        });

    } catch (error) {
        console.error("Supabase error:", error);
        res.status(500).json({
            error: "Unable to save airport search."
        });
    }
});

app.get("/api/flights", async (req, res) => {
    try {
        const airport = (req.query.airport || "").toUpperCase();
        const direction = req.query.direction || "departure";

        if (!/^[A-Z]{3}$/.test(airport)) {
            return res.status(400).json({
                error: "Please provide a valid 3-letter airport code."
            });
        }

        if (!["departure", "arrival"].includes(direction)) {
            return res.status(400).json({
                error: "Direction must be departure or arrival."
            });
        }

        const apiKey = process.env.AVIATIONSTACK_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                error: "AviationStack API key is missing."
            });
        }

        const params = new URLSearchParams({
            access_key: apiKey,
            [direction === "departure" ? "dep_iata" : "arr_iata"]: airport,
            limit: "100"
        });

        const apiUrl =
            `https://api.aviationstack.com/v1/flights?${params}`;

        const response = await fetch(apiUrl);
        const data = await response.json();

        if (!response.ok || data.error) {
            return res.status(response.status || 502).json({
                error: "AviationStack request failed.",
                details: data.error || data
            });
        }

        res.json(data);

    } catch (error) {
        console.error("Flight API error:", error);

        res.status(500).json({
            error: "Unable to retrieve flight information."
        });
    }
});


app.get("/api/flight-lookup", async (req, res) => {
    try {
        const airport = (req.query.airport || "").trim().toUpperCase();
        const flightNumber = (req.query.flight || "").trim().toUpperCase();

        if (!/^[A-Z]{3}$/.test(airport)) {
            return res.status(400).json({
                error: "Please provide a valid airport code."
            });
        }

        if (!/^[A-Z0-9]{2,8}$/.test(flightNumber)) {
            return res.status(400).json({
                error: "Please enter a valid flight number."
            });
        }

        const apiKey = process.env.AVIATIONSTACK_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                error: "AviationStack API key is missing."
            });
        }

        const searchFlights = async (direction) => {
            const params = new URLSearchParams({
                access_key: apiKey,
                flight_iata: flightNumber,
                [direction === "departure" ? "dep_iata" : "arr_iata"]: airport,
                limit: "100"
            });

            const response = await fetch(
                `https://api.aviationstack.com/v1/flights?${params}`
            );

            const data = await response.json();

            if (!response.ok || data.error) {
                throw new Error("AviationStack flight lookup failed.");
            }

            return data.data || [];
        };

        const [departures, arrivals] = await Promise.all([
            searchFlights("departure"),
            searchFlights("arrival")
        ]);

        const flights = [...departures, ...arrivals];

        const uniqueFlights = flights.filter((flight, index, self) =>
            index === self.findIndex(item =>
                item.flight?.iata === flight.flight?.iata &&
                item.flight_date === flight.flight_date &&
                item.departure?.iata === flight.departure?.iata &&
                item.arrival?.iata === flight.arrival?.iata
            )
        );

        res.json({
            data: uniqueFlights
        });

    } catch (error) {
        console.error("Flight lookup error:", error);

        res.status(500).json({
            error: "Unable to look up this flight."
        });
    }
});

module.exports = app;

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`AirportStatus server running at http://localhost:${PORT}`);
    });
}