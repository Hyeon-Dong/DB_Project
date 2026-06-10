import React from 'react';

// 🔥 기존 구조를 유지하며 onDeleteWeather만 props로 추가로 받아옵니다.
function WeatherList({ weatherList, onDeleteWeather }) {
  // 데이터가 없을 때 캡처 화면에 있던 예외 처리 문구 유지
  if (!weatherList || weatherList.length === 0) {
    return (
      <div className="p-4 border border-dashed rounded text-center text-gray-500">
        아직 기록된 기상 데이터가 없거나 데이터를 불러오는 중입니다. 🌤️
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h3 className="text-lg font-bold mb-2">📊 기록된 기상 데이터 실험 목록</h3>
      <div className="space-y-2">
        {weatherList.map((data, index) => (
          <div key={index} className="p-3 border rounded bg-white shadow-sm flex justify-between items-center">
            {/* 데이터 출력부: location, temp, status 값을 사용합니다 */}
            <div>
              <span className="font-semibold text-blue-600">[{data.location}]</span>{' '}
              <span>{data.temp}°C</span> — <span className="text-gray-600">{data.status}</span>
            </div>
            
            {/* 날짜 표시부와 삭제 버튼 영역 */}
            <div className="flex items-center space-x-3">
              <span className="text-xs text-gray-400">{data.recordedAt}</span>
              
              <button 
                onClick={() => onDeleteWeather && onDeleteWeather(index)}
                className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
              >
                삭제
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WeatherList;