import React, { useState } from 'react';

function WeatherForm({ onAddWeather }) {
  // 화면 캡처에 있는 입력창 데이터 상태 관리
  const [temperature, setTemperature] = useState('');
  const [condition, setCondition] = useState('맑음');

  const handleSubmit = (e) => {
    e.preventDefault();

    // 부모(App.jsx)로부터 받은 함수를 통해 데이터를 위로 올려 보냄
    onAddWeather({
      city: '서울', // 현재 선택된 도시가 고정되어 있다면 임시로 배치
      temp: temperature || '20', // 입력 안 했을 시 기본값 예시
      status: condition,
      date: new Date().toLocaleDateString()
    });

    // 입력창 초기화
    setTemperature('');
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded bg-gray-50">
      <div className="mb-3">
        <label className="block text-sm font-medium mb-1">선택된 도시</label>
        <input 
          type="text" 
          value="서울" 
          disabled 
          className="w-full p-2 border rounded bg-gray-200 text-gray-500 cursor-not-allowed"
        />
      </div>
      <div className="mb-3">
        <label className="block text-sm font-medium mb-1">기온 (°C)</label>
        <input 
          type="number" 
          value={temperature}
          onChange={(e) => setTemperature(e.target.value)}
          placeholder="예: 21" 
          className="w-full p-2 border rounded"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">날씨 상태</label>
        <select 
          value={condition} 
          onChange={(e) => setCondition(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="맑음">☀️ 맑음</option>
          <option value="흐림">☁️ 흐림</option>
          <option value="비">🌧️ 비</option>
          <option value="눈">❄️ 눈</option>
        </select>
      </div>
      <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
        기록 저장하기
      </button>
    </form>
  );
}

export default WeatherForm;