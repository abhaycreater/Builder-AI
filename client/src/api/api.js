import axios from "axios";

console.log("API.JS FILE LOADED");

const api = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL || "http://localhost:3000/api",
    withCredentials: true,
});

console.log("API BASE URL:", api.defaults.baseURL);

export default api;