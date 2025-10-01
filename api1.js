const cityInput = document.getElementById("cityInput");
        const searchBtn = document.getElementById("searchBtn");
        const weatherResults = document.getElementById("weatherResults");
        const errorMsg = document.getElementById("errorMsg");

        // Function returning a Promise
        function fetchWeather(city) {
            return new Promise((resolve, reject) => {
                fetch('https://goweather.herokuapp.com/weather/${city}')

                    .then(res => {
                    if (!res.ok) {
                        reject("City not found or API error!");
                    }
                    return res.json();
                })
                        .then(data => {
                            if (!data.temperature) {
                                reject("No data available!");
                            } else {
                                resolve({ city, ...data });
                            }
                        })
                        .catch(() => reject("Network error!"));
            });
        }

        // Display weather card
        function displayWeather(data) {
            const card = document.createElement("div");
            card.className = "weather-card";
            card.innerHTML = `
        <h3>${data.city}</h3>
        <p>🌡 Temperature: ${data.temperature}</p>
        <p>💨 Wind: ${data.wind}</p>
        <p>🌤 Condition: ${data.description}</p>
      `;
            weatherResults.appendChild(card);
        }

        // Handle city search
        async function getWeather() {
            const city = cityInput.value.trim();
            if (!city) return;

            errorMsg.textContent = "";
            weatherResults.innerHTML = "";

            try {
                // Save last searched city
                localStorage.setItem("lastCity", city);

                const data = await fetchWeather(city);
                displayWeather(data);
            } catch (error) {
                errorMsg.textContent = error;
            }
        }

        // Event listener
        searchBtn.addEventListener("click", getWeather);

        // Load last searched city on refresh
        window.onload = async () => {
            const lastCity = localStorage.getItem("lastCity");
            if (lastCity) {
                cityInput.value = lastCity;
                await getWeather();
            }
        };

        // Sequential fetch example
        async function fetchSequential(cities) {
            for (let city of cities) {
                try {
                    const data = await fetchWeather(city);
                    displayWeather(data);
                } catch (err) {
                    console.log('Error fetching ${ city }:', err);
                }
            }
        }

        // Parallel fetch example
        async function fetchParallel(cities) {
            try {
                const results = await Promise.all(cities.map(city => fetchWeather(city)));
                results.forEach(data => displayWeather(data));
            } catch (err) {
                console.log("Parallel fetch error:", err);
            }
        }