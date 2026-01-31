import React, { useState, useEffect } from 'react';
import { sessionAPI } from '../services/api';
import './FocusTimer.css';

const FocusTimer = () => {
  const [isActive, setIsActive] = useState(false);
  const [time, setTime] = useState(0);
  const [currentSession, setCurrentSession] = useState(null);
  const [category, setCategory] = useState('work');
  const [intendedDuration, setIntendedDuration] = useState(25);

  const startSession = async () => {
    try {
      const response = await sessionAPI.startSession({
        intendedDuration,
        category,
      });
      
      setCurrentSession(response.data);
      setIsActive(true);
      setTime(0);
    } catch (error) {
      console.error('Failed to start session:', error);
    }
  };

  const endSession = async () => {
    if (!currentSession) return;
    
    try {
      await sessionAPI.endSession(currentSession._id);
      setIsActive(false);
      setCurrentSession(null);
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  };

  const logDistraction = async (source, category = 'other') => {
    if (!currentSession) return;
    
    try {
      await sessionAPI.logDistraction(currentSession._id, {
        source,
        category,
      });
      alert(`Logged distraction: ${source}`);
    } catch (error) {
      console.error('Failed to log distraction:', error);
    }
  };

  useEffect(() => {
    let interval = null;
    
    if (isActive) {
      interval = setInterval(() => {
        setTime((prevTime) => prevTime + 1);
      }, 1000);
    } else if (!isActive && time !== 0) {
      clearInterval(interval);
    }
    
    return () => clearInterval(interval);
  }, [isActive, time]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="focus-timer">
      <div className="timer-header">
        <h2>Focus Session</h2>
        {!isActive && (
          <div className="session-settings">
            <select 
              value={category} 
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="work">Work</option>
              <option value="study">Study</option>
              <option value="creative">Creative</option>
              <option value="coding">Coding</option>
              <option value="reading">Reading</option>
            </select>
            <input
              type="number"
              value={intendedDuration}
              onChange={(e) => setIntendedDuration(e.target.value)}
              min="1"
              max="120"
            />
            <span>minutes</span>
          </div>
        )}
      </div>

      <div className="timer-display">
        <div className="time">{formatTime(time)}</div>
        <div className="timer-controls">
          {!isActive ? (
            <button onClick={startSession} className="start-btn">
              Start Focus Session
            </button>
          ) : (
            <button onClick={endSession} className="end-btn">
              End Session
            </button>
          )}
        </div>
      </div>

      {isActive && (
        <div className="distraction-logger">
          <h3>Quick Distraction Log</h3>
          <div className="distraction-buttons">
            <button onClick={() => logDistraction('Phone', 'notification')}>
              📱 Phone
            </button>
            <button onClick={() => logDistraction('Email', 'notification')}>
              📧 Email
            </button>
            <button onClick={() => logDistraction('Social Media', 'social')}>
              🌐 Social Media
            </button>
            <button onClick={() => logDistraction('Mind Wandering', 'internal')}>
              💭 Mind Wandering
            </button>
            <button onClick={() => logDistraction('Noise', 'environment')}>
              🔊 Noise
            </button>
            <button onClick={() => logDistraction('Hunger/Thirst', 'internal')}>
              🍽️ Hunger/Thirst
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FocusTimer;