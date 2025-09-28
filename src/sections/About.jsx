// MisrNdvi.jsx
import React, { useState, useEffect } from 'react';
import './MisrNdvi.css';

const MisrNdvi = () => {
  const [misrData, setMisrData] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('Argentina');
  const [selectedYear, setSelectedYear] = useState('2000');
  const [loading, setLoading] = useState(true);

  // Load the JSON data
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/datas/MISR.json');
        const data = await response.json();
        setMisrData(data);
        setLoading(false);
      } catch (error) {
        console.error('Error loading MISR NDVI data:', error);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return <div className="loading">Loading MISR NDVI data...</div>;
  }

  if (!misrData) {
    return <div className="error">Error loading MISR data. Please try again.</div>;
  }

  const countries = Object.keys(misrData);
  const countryData = misrData[selectedCountry];
  const ndviData = countryData?.MISR?.ndvi;

  // Get available years for the selected country
  const availableYears = ndviData 
    ? Object.keys(ndviData)
        .map(key => key.replace('ndvi_', ''))
        .sort()
    : [];

  const yearKey = `ndvi_${selectedYear}`;
  const yearData = ndviData?.[yearKey];

  // Extract NDVI ranges from description
  const extractNdviRanges = (description) => {
    const ranges = description.match(/0\.[0-9]–0\.[0-9]/g) || description.match(/0\.[0-9]-0\.[0-9]/g);
    return ranges || ['0.2-0.8'];
  };

  const ndviRanges = yearData ? extractNdviRanges(yearData.per_picture_info) : [];

  return (
    <div className="misr-container">
      <header className="misr-header">
        <div className="header-content">
          <h1>MISR NDVI Vegetation Monitoring</h1>
          <p>Multi-angle Imaging SpectroRadiometer • Terra Satellite • Vegetation Health Assessment</p>
          <div className="data-source">
            <span className="badge">🌿 Multi-angle Observation</span>
            <span className="badge">📡 MISR Instrument</span>
            <span className="badge">🛰️ Terra Satellite</span>
          </div>
        </div>
      </header>

      {/* Selection Panel */}
      <div className="selection-panel">
        <div className="selector-group">
          <label htmlFor="country-select">Select Country:</label>
          <select 
            id="country-select"
            value={selectedCountry} 
            onChange={(e) => {
              setSelectedCountry(e.target.value);
              setSelectedYear('2000');
            }}
          >
            {countries.map(country => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
        </div>

        <div className="selector-group">
          <label htmlFor="year-select">Select Year:</label>
          <select 
            id="year-select"
            value={selectedYear} 
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            {availableYears.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content */}
      {yearData && (
        <div className="data-display">
          {/* Image and Terra Data Section */}
          <div className="image-terra-section">
            <div className="image-container">
              <h2>{selectedCountry} - {selectedYear}</h2>
              <div className="image-wrapper">
                <img 
                  src={yearData.img} 
                  alt={`MISR NDVI data for ${selectedCountry} in ${selectedYear}`}
                  onError={(e) => {
                    e.target.src = '/placeholder-misr.jpg';
                  }}
                />
              </div>
              <div className="image-info">
                <p>{yearData.per_picture_info}</p>
              </div>
            </div>

            {/* Terra Data Insights */}
            <div className="terra-data-section">
              <h3>Terra MISR Data</h3>
              <div className="terra-card">
                <div className="sensor-info">
                  <span className="sensor-label">Sensor:</span>
                  <span className="sensor-value">{yearData.terra_data.sensor}</span>
                </div>
                <div className="ndvi-average">
                  <span className="average-label">Average NDVI:</span>
                  <span className="average-value">{yearData.terra_data.average_ndvi}</span>
                  <div className="ndvi-scale">
                    <div className="scale-bar">
                      <div 
                        className="scale-fill" 
                        style={{ width: `${yearData.terra_data.average_ndvi * 100}%` }}
                      ></div>
                    </div>
                    <div className="scale-labels">
                      <span>0.0</span>
                      <span>0.5</span>
                      <span>1.0</span>
                    </div>
                  </div>
                </div>
                <div className="assessment">
                  <span className="assessment-label">Assessment:</span>
                  <p>{yearData.terra_data.assessment}</p>
                </div>
              </div>

              {/* NDVI Ranges */}
              <div className="ranges-card">
                <h4>Vegetation Density Ranges</h4>
                <div className="ranges-grid">
                  {ndviRanges.map((range, index) => (
                    <div key={index} className="range-item">
                      <span className="range-value">{range}</span>
                      <span className="range-label">NDVI Range</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Vegetation State */}
          <div className="vegetation-section">
            <h3>Vegetation State Analysis</h3>
            <div className="vegetation-card">
              <p>{yearData.vegetation_state}</p>
            </div>
          </div>

          {/* Community Impact Grid */}
          <div className="impact-grid">
            <div className="impact-section">
              <h3>Community Impact Analysis</h3>
              <div className="impact-cards">
                <div className="impact-card agriculture">
                  <div className="impact-icon">🌾</div>
                  <div className="impact-content">
                    <h4>Agriculture</h4>
                    <p>{yearData.community_impact.agriculture}</p>
                  </div>
                </div>
                
                {yearData.community_impact.water_resources && yearData.community_impact.water_resources !== 'ok' && (
                  <div className="impact-card water">
                    <div className="impact-icon">💧</div>
                    <div className="impact-content">
                      <h4>Water Resources</h4>
                      <p>{yearData.community_impact.water_resources}</p>
                    </div>
                  </div>
                )}
                
                {yearData.community_impact.urban_areas && yearData.community_impact.urban_areas !== 'ok' && (
                  <div className="impact-card urban">
                    <div className="impact-icon">🏙️</div>
                    <div className="impact-content">
                      <h4>Urban Areas</h4>
                      <p>{yearData.community_impact.urban_areas}</p>
                    </div>
                  </div>
                )}
                
                {yearData.community_impact.forests && yearData.community_impact.forests !== 'ok' && (
                  <div className="impact-card forests">
                    <div className="impact-icon">🌲</div>
                    <div className="impact-content">
                      <h4>Forests</h4>
                      <p>{yearData.community_impact.forests}</p>
                    </div>
                  </div>
                )}
                
                {yearData.community_impact.livelihoods && yearData.community_impact.livelihoods !== 'ok' && (
                  <div className="impact-card livelihoods">
                    <div className="impact-icon">👨‍🌾</div>
                    <div className="impact-content">
                      <h4>Livelihoods</h4>
                      <p>{yearData.community_impact.livelihoods}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Response Suggestions */}
            <div className="response-section">
              <h3>Response & Mitigation Strategies</h3>
              <div className="response-card">
                <div className="response-list">
                  {yearData.our_response_suggestions.map((suggestion, index) => (
                    <div key={index} className="response-item">
                      <span className="response-number">{index + 1}</span>
                      <p>{suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Year Navigation */}
          <div className="year-navigation">
            <div className="nav-buttons">
              <button 
                onClick={() => {
                  const currentIndex = availableYears.indexOf(selectedYear);
                  if (currentIndex > 0) {
                    setSelectedYear(availableYears[currentIndex - 1]);
                  }
                }}
                disabled={availableYears.indexOf(selectedYear) === 0}
              >
                ← Previous Year
              </button>
              
              <div className="year-display">
                <span className="current-year">{selectedYear}</span>
                <span className="year-range">
                  {availableYears[0]} - {availableYears[availableYears.length - 1]}
                </span>
              </div>
              
              <button 
                onClick={() => {
                  const currentIndex = availableYears.indexOf(selectedYear);
                  if (currentIndex < availableYears.length - 1) {
                    setSelectedYear(availableYears[currentIndex + 1]);
                  }
                }}
                disabled={availableYears.indexOf(selectedYear) === availableYears.length - 1}
              >
                Next Year →
              </button>
            </div>

            <div className="year-quick-select">
              {availableYears.slice(-8).map(year => (
                <button
                  key={year}
                  className={`year-chip ${selectedYear === year ? 'active' : ''}`}
                  onClick={() => setSelectedYear(year)}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* About MISR */}
      <div className="about-misr">
        <h3>About MISR (Multi-angle Imaging SpectroRadiometer)</h3>
        <div className="about-content">
          <p>
            MISR aboard NASA's Terra satellite observes Earth with nine cameras at different angles, 
            providing unique multi-angle views of vegetation structure and health. This allows for 
            more accurate NDVI measurements and better understanding of vegetation dynamics.
          </p>
          <div className="misr-features">
            <div className="feature">
              <span className="feature-icon">📐</span>
              <div>
                <h4>Multi-angle Observation</h4>
                <p>Nine cameras viewing at different angles for comprehensive vegetation analysis</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">🌿</span>
              <div>
                <h4>Vegetation Structure</h4>
                <p>Measures canopy structure and density beyond traditional NDVI</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">🛰️</span>
              <div>
                <h4>Terra Satellite</h4>
                <p>Part of NASA's Earth Observing System since 1999</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MisrNdvi;