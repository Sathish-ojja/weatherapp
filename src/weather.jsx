import React, { useState } from "react";
import "./App.css";

function App() {
  // States to manage city input, fetched weather, errors, and loading spinner
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch lat/lon of city from open-meteo geocoding API
  async function fetchCoordinates(cityName) {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1`
    );
    const geoData = await geoResponse.json();
    if (geoData.results && geoData.results.length > 0) {
      return {
        latitude: geoData.results[0].latitude,
        longitude: geoData.results[0].longitude,
      };
    } else {
      throw new Error("City not found");
    }
  }

  // Fetch weather data by latitude and longitude
  async function fetchWeatherData() {
    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const coords = await fetchCoordinates(city);
      const { latitude, longitude } = coords;

      // Fetch current weather data
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherResponse.json();

      if (weatherData.current_weather) {
        setWeather({ ...weatherData.current_weather, city });
      } else {
        setError("Weather data not found for this location.");
      }
    } catch (err) {
      setError(err.message || "Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  }

  // Form submit handler to call weather fetch
  const handleSubmit = (e) => {
    e.preventDefault();
    if (city.trim() !== "") {
      fetchWeatherData();
    } else {
      setError("Please enter a city name.");
    }
  };

  return (
    <div className="app-container">
      <h1>Weather Now</h1>

      <form onSubmit={handleSubmit} className="search-form">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="city-input"
        />
        <button type="submit" disabled={loading} className="fetch-btn">
          {loading ? "Loading..." : "Get Weather"}
        </button>
      </form>

      {error && <p className="error-message">{error}</p>}

      {weather && (
        <div className="weather-card">
          <h2>{weather.city}</h2>
          <p>Temperature: {weather.temperature}°C</p>
          <p>Wind Speed: {weather.windspeed} km/h</p>
          <p>Weather Code: {weather.weathercode}</p>
          <p>Time: {weather.time}</p>
        </div>
      )}
    </div>
  );
}

export default App;
