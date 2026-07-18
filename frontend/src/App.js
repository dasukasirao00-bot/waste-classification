import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please select a valid image (JPEG, PNG, or WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be under 5 MB.');
      return;
    }

    if (preview) URL.revokeObjectURL(preview);
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post(`${API_URL}/predict`, formData);
      setResult(response.data);
    } catch (error) {
      const message = error.response?.data?.error || error.message || 'Network error';
      setResult({ error: message });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    if (preview) URL.revokeObjectURL(preview);
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="container">
      <h1>Waste Classification</h1>
      <p>Upload an image of waste to identify its category.</p>

      <div className="upload-section">
        <input type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} />
        {preview && (
          <div className="preview">
            <img src={preview} alt="Preview" />
          </div>
        )}

        <div className="actions">
          <button
            onClick={handleUpload}
            disabled={!selectedFile || loading}
            className={`btn primary ${(!selectedFile || loading) ? 'disabled' : ''}`}
          >
            {loading ? 'Analyzing...' : 'Predict'}
          </button>
          {result && !loading && (
            <button onClick={resetForm} className="btn secondary reset-btn">
              Clear
            </button>
          )}
        </div>
      </div>

      {loading && <div className="spinner">Processing...</div>}

      {result && !loading && (
        <div className="result">
          {result.error ? (
            <div className="error-message">{result.error}</div>
          ) : (
            <>
              <h2>Prediction: {result.category}</h2>
              <p>Confidence: {(result.confidence * 100).toFixed(2)}%</p>
              <progress value={result.confidence} max="1" className="confidence-bar" />
              {result.all_probabilities && (
                <div className="probabilities">
                  <h3>Class Probabilities</h3>
                  <ul>
                    {Object.entries(result.all_probabilities).map(([cls, prob]) => (
                      <li key={cls}>
                        {cls}: {(prob * 100).toFixed(2)}%
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
