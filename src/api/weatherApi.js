const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

//step one  to implementation of the icons matching condition
const CONDITIONS = [
    { codes: [0], label: "Ensoleillé"},
    { codes: [1,2,3,45,48] , label : "Nuageux"},
    { codes: [51,53,55,56,57,61,63,65,66,67,80,81,82], label: "Pluie"},
    { codes: [71,73,75,77,85,86], label: "Neige"},
    { codes: [95,96,99], label: "Orage"},
]

const DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

//   get condition helper

export function getCondition(weatherCode) {
    const found = CONDITIONS.find((c) => c.codes.includes(weatherCode));
    return found ? found.label : "Nuageux";
}

// fetching api corrdinations city 
export async function fetchCoordinates(city) {
    const url = `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=fr&format=json`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Erreur réseau lors de la recherche de la ville");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error(`Ville introuvable : ${city}`);
    }

    const {latitude, longitude, name } = data.results[0];
    return { latitude,longitude,name};

   

}

 // fetch from the forecast api 
    export async function fetchForecast(latitude, longitude) {
     const url =
    `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&forecast_days=6&timezone=auto`;

    const response = await fetch(url);

    if(!response.ok) {
        throw new Error("Erreur réseau lors de la récupération de la météo");
    }

    return response.json();
    };

    //fetch a nd extract the format 

    export async function getWeather(city) {
        try {
            const {latitude,longitude,name} = await fetchCoordinates(city);
            const data = await fetchForecast(latitude,longitude);

            const current = {
                city: name,
                temperature: Math.round(data.current.temperature_2m),
                humidity : data.current.relative_humidity_2m,
                windSpeed: data.current.wind_speed_10m,
                condition: getCondition(data.current.weather_code),
            };

            //maping each data fetch from the api
            const forecast = data.daily.time.slice(1, 6).map((dateString, index) => {
                const forecastIndex = index + 1;
                return {
                    day: DAYS[new Date(`${dateString}T12:00:00`).getDay()],
                    tempMax: Math.round(data.daily.temperature_2m_max[forecastIndex]),
                    tempMin: Math.round(data.daily.temperature_2m_min[forecastIndex]),
                    condition: getCondition(data.daily.weather_code[forecastIndex]),
                };
            });

            return {current , forecast};
        }catch (error) {
            if (error instanceof TypeError) {
                throw new Error ("Connexion impossible.Verifier votre reseau.");
            }
            throw error;
        }
    }
