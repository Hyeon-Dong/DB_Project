-- pgbench용 SERIALIZABLE 워크로드
-- 목적: SET TRANSACTION ISOLATION LEVEL SERIALIZABLE 을 적용하여
--        동시성 충돌을 줄이고, 필요 시 Serialization Failure를 관찰할 수 있도록 합니다.

BEGIN;
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;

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
