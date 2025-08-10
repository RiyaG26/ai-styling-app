import React, { useState } from 'react';
import axios from 'axios';

export default function OutfitStyler() {
  const [images, setImages] = useState([]);
  const [formData, setFormData] = useState({
    occasion: '',
    timeOfDay: '',
    weather: '',
    venue: '',
    mood: '',
    temperature: '',
    dressCode: '',
  });
  const [suggestion, setSuggestion] = useState(null);

  const handleImageUpload = (e) => {
    const selectedImages = Array.from(e.target.files);
    setImages(selectedImages);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const data = new FormData();
    images.forEach((img) => data.append('images', img));
    Object.entries(formData).forEach(([key, val]) => data.append(key, val));

    try {
      const res = await axios.post('http://localhost:5000/suggest-outfit', data);
      setSuggestion(res.data);
    } catch (error) {
      alert("Something went wrong with the upload. Please ensure your backend is running and check upload permissions.");
    }
  };

  return (
    <div className="p-6 space-y-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold">AI Styler</h1>

      <input
        type="file"
        multiple
        accept="image/*"
        onChange={handleImageUpload}
        className="w-full p-2 border border-gray-300 rounded"
      />

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((img, idx) => (
            <div key={idx} className="text-xs text-gray-600 truncate">
              📸 {img.name}
            </div>
          ))}
        </div>
      )}

      <input name="occasion" placeholder="Occasion" onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded" />
      <input name="timeOfDay" placeholder="Time of Day (Morning/Evening)" onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded" />
      <input name="weather" placeholder="Weather (Sunny/Rainy etc.)" onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded" />
      <input name="temperature" placeholder="Temperature (°C)" onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded" />
      <input name="venue" placeholder="Venue Type (Indoor/Outdoor)" onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded" />
      <input name="mood" placeholder="Mood (Casual, Formal, Playful...)" onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded" />
      <input name="dressCode" placeholder="Dress Code (if any)" onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded" />

      <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        Suggest Outfit
      </button>

      {suggestion && (
        <div className="border p-4 rounded shadow bg-white mt-4">
          <h2 className="text-lg font-semibold">Suggested Outfit</h2>
          <p>{suggestion.outfit}</p>
        </div>
      )}
    </div>
  );
}
