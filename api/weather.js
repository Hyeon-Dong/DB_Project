export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  // 기상 관련 가상 데이터 세팅
  const mockWeatherData = [
    { id: 1, location: 'Incheon', temp: '18°C', status: 'Sunny' },
    { id: 2, location: 'Seoul', temp: '20°C', status: 'Cloudy' }
  ];

  res.status(200).json(mockWeatherData);
}