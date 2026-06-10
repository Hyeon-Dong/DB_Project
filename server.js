import express from 'express';
import { Pool } from 'pg';
import cors from 'cors';

const app = express();
app.use(express.json());
app.use(cors());

const pool = new Pool({
  user: process.env.DB_USER || 'dweb',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'dweb_db',
  password: process.env.DB_PASSWORD || '1234',
  port: Number(process.env.DB_PORT || 5432),
});

const checkDbConnection = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('PostgreSQL 연결 성공');
  } catch (err) {
    console.error('PostgreSQL 초기 연결 실패:', err.message || err);
  }
};
checkDbConnection();

app.get('/', (req, res) => {
  res.send('Backend is running');
});

app.get('/api/weather', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM weather_records ORDER BY recorded_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('DB 조회 에러:', err);
    res.status(500).json({ error: '데이터베이스 조회 실패' });
  }
});

/**
 * [POST] 새로운 기상 데이터 추가
 * ACID 설명:
 * - Atomicity: BEGIN 이후 INSERT가 성공해야 COMMIT, 실패하면 ROLLBACK으로 전체 작업을 취소합니다.
 * - Consistency: city/temperature/status 값 검증 후 DB 스키마 제약조건을 지키도록 합니다.
 * - Isolation: 트랜잭션 내부에서는 다른 세션의 중간 결과가 보이지 않아 작업이 안전합니다.
 * - Durability: COMMIT 후에는 PostgreSQL이 변경 사항을 안정적으로 저장합니다.
 */
app.post('/api/weather', async (req, res) => {
  const client = await pool.connect();

  try {
    const { city, temperature, status } = req.body;

    if (!city || temperature == null || !status) {
      return res.status(400).json({ error: 'city, temperature, status는 모두 필수입니다.' });
    }

    await client.query('BEGIN');
    await client.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');

    const result = await client.query(
      'INSERT INTO weather_records (city, temperature, status) VALUES ($1, $2, $3) RETURNING *',
      [city, temperature, status]
    );

    await client.query('COMMIT');
    res.status(201).json(result.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '40001') {
      console.error('Serialization Failure (동시성 충돌):', err);
      return res.status(409).json({ error: '동시성 충돌로 인해 트랜잭션이 실패했습니다. 다시 시도해주세요.' });
    }
    console.error('DB 저장 에러:', err);
    res.status(500).json({ error: '데이터베이스 저장 실패' });
  } finally {
    client.release();
  }
});

/**
 * [PUT] 기존 기상 데이터 수정
 * ACID 설명:
 * - Atomicity: UPDATE가 한 번에 반영되며, 실패 시 기존 상태로 되돌립니다.
 * - Consistency: 수정 대상 ID와 필수 값이 있어야만 정상 반영됩니다.
 * - Isolation: 다른 사용자의 변경과 충돌 없이 트랜잭션 단위로 반영됩니다.
 * - Durability: COMMIT된 수정 내용은 PostgreSQL에 영구 저장됩니다.
 */
app.put('/api/weather/:id', async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;
    const { city, temperature, status } = req.body;

    if (!id || !city || temperature == null || !status) {
      return res.status(400).json({ error: 'id, city, temperature, status는 모두 필수입니다.' });
    }

    await client.query('BEGIN');
    await client.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');

    const result = await client.query(
      'UPDATE weather_records SET city = $1, temperature = $2, status = $3 WHERE id = $4 RETURNING *',
      [city, temperature, status, id]
    );

    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: '수정할 데이터를 찾을 수 없습니다.' });
    }

    await client.query('COMMIT');
    res.json(result.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '40001') {
      console.error('Serialization Failure (동시성 충돌):', err);
      return res.status(409).json({ error: '동시성 충돌로 인해 수정 트랜잭션이 실패했습니다. 다시 시도해주세요.' });
    }
    console.error('DB 수정 에러:', err);
    res.status(500).json({ error: '데이터베이스 수정 실패' });
  } finally {
    client.release();
  }
});

/**
 * [DELETE] 기상 데이터 삭제
 * ACID 설명:
 * - Atomicity: DELETE가 성공해야만 최종 반영되고, 실패 시 모두 원복됩니다.
 * - Consistency: 삭제 대상이 없으면 404로 명확히 응답합니다.
 * - Isolation: 다른 트랜잭션과 충돌 없이 안전하게 삭제됩니다.
 * - Durability: COMMIT된 삭제 결과는 DB에 영구 반영됩니다.
 */
app.delete('/api/weather/:id', async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;

    await client.query('BEGIN');
    await client.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');

    const result = await client.query('DELETE FROM weather_records WHERE id = $1 RETURNING *', [id]);

    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: '삭제할 데이터를 찾을 수 없습니다.' });
    }

    await client.query('COMMIT');
    res.json({ message: '성공적으로 삭제되었습니다.', deletedData: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '40001') {
      console.error('Serialization Failure (동시성 충돌):', err);
      return res.status(409).json({ error: '동시성 충돌로 인해 삭제 트랜잭션이 실패했습니다. 다시 시도해주세요.' });
    }
    console.error('DB 삭제 에러:', err);
    res.status(500).json({ error: '데이터베이스 삭제 실패' });
  } finally {
    client.release();
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`백엔드 서버가 ${PORT}번 포트에서 정상 작동 중입니다!`);
});