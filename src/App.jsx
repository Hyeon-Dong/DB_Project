import React, { useState, useEffect } from 'react';
import WeatherForm from './components/WeatherForm';
import WeatherList from './components/WeatherList';

function App() {
  // 1. 기상 정보 리스트를 관리할 상태(State)
  const [weatherData, setWeatherData] = useState([]);

  // 2. [초기화 및 DBMS 싱크] 화면이 켜질 때 로컬스토리지를 먼저 보여주고, 백엔드(5000포트)에서 데이터를 가져와 업데이트함
  useEffect(() => {
    // 먼저 로컬스토리지에 있던 데이터를 빠르게 띄움 (캐싱 적용)
    const savedWeather = localStorage.getItem('wp_weather_data');
    if (savedWeather) {
      setWeatherData(JSON.parse(savedWeather));
    }

    // 🔥 [서버 데이터 불러와서 화면에 뿌려주기]
    fetch('http://localhost:5000/api/weather')
      .then((res) => res.json())
      .then((dbData) => {
        // 백엔드 PostgreSQL에서 받아온 데이터를 기존 UI 컴포넌트 변수명(location, temp 등)에 맞게 변환
        const formattedData = dbData.map(item => ({
          id: item.id, // 삭제할 때 사용할 고유 식별자
          location: item.city,
          temp: item.temperature,
          status: item.status,
          recordedAt: item.recorded_at
        }));

        // 상태값과 로컬스토리지를 실제 DB 데이터로 최종 동기화
        setWeatherData(formattedData);
        localStorage.setItem('wp_weather_data', JSON.stringify(formattedData));
      })
      .catch((error) => console.error('DB 주소에서 데이터를 불러오지 못했습니다:', error));
  }, []);

  // 3. [데이터 추가 함수] WeatherForm에서 새 데이터를 보낼 때 호출할 함수
  const handleAddWeather = async (newWeather) => {
    try {
      // 5000번 포트 백엔드 API로 저장 요청
      const response = await fetch('http://localhost:5000/api/weather', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          city: newWeather.city,
          temperature: newWeather.temp,
          status: newWeather.status,
          recorded_at: newWeather.recordedAt || newWeather.date || new Date().toISOString(),
        }),
      });

      if (response.ok) {
        const savedDataFromDB = await response.json(); // DB가 발급해 준 진짜 id가 담긴 데이터

        // 화면에 바로 뿌려주기 위한 변수명 매핑
        const formattedNewData = {
          id: savedDataFromDB.id,
          location: savedDataFromDB.city,
          temp: savedDataFromDB.temperature,
          status: savedDataFromDB.status,
          recordedAt: savedDataFromDB.recorded_at
        };

        const updatedList = [...weatherData, formattedNewData];
        setWeatherData(updatedList);
        localStorage.setItem('wp_weather_data', JSON.stringify(updatedList));
      }
    } catch (error) {
      console.error('DB 저장 실패', error);
    }
  };

  // 4. [데이터 삭제 함수] 화면에서 삭제 버튼을 누르면 호출됨
  const handleDeleteWeather = async (indexToDelete) => {
    const itemToDelete = weatherData[indexToDelete];

    // 데이터에 고유 id가 존재하면 백엔드 DB 삭제 API 호출
    if (itemToDelete && itemToDelete.id) {
      try {
        const response = await fetch(`http://localhost:5000/api/weather/${itemToDelete.id}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
          throw new Error('서버 삭제 실패');
        }
      } catch (error) {
        console.error('DB 삭제 실패:', error);
        alert('데이터베이스 삭제에 실패했습니다.');
        return; // DB 삭제 실패 시 화면에서도 지우지 않고 중단
      }
    }

    // DB 삭제 성공 시 프론트엔드 화면 배열 및 로컬스토리지에서도 지움
    const updatedList = weatherData.filter((_, index) => index !== indexToDelete);
    setWeatherData(updatedList);
    localStorage.setItem('wp_weather_data', JSON.stringify(updatedList));
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">🌤️ 기상 정보 가상 데이터 실험</h1>
      
      <WeatherForm onAddWeather={handleAddWeather} />
      <WeatherList 
        weatherList={weatherData}
        onDeleteWeather={handleDeleteWeather}
      />
    </div>
  );
}

export default App;