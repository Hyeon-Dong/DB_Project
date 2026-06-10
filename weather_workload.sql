-- pgbench용 기본 워크로드
-- 목적: weather_records 테이블에 대해 INSERT -> UPDATE -> DELETE를 반복 수행하여
--        일반적인 트랜잭션 처리량(TPS)과 지연시간(Latency)을 측정합니다.

BEGIN;

INSERT INTO weather_records (city, temperature, status)
VALUES (
  (ARRAY['Seoul','Busan','Daegu','Incheon','Gwangju'])[(random() * 4)::int + 1],
  (random() * 40)::numeric(5,2),
  (ARRAY['Sunny','Cloudy','Rainy'])[(random() * 2)::int + 1]
)
RETURNING id \gset

UPDATE weather_records
SET temperature = temperature + 0.5,
    status = 'UPDATED'
WHERE id = :id;

DELETE FROM weather_records
WHERE id = :id;

COMMIT;
