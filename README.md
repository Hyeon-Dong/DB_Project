# DB_Project

PostgreSQL 기반 기상 데이터 관리 시스템

## 프로젝트 소개

사용자가 도시, 기온, 날씨 상태를 입력하면 PostgreSQL 데이터베이스에 저장하고 조회 및 삭제할 수 있는 웹 서비스입니다.

## 기술 스택

* Frontend: React + Vite
* Backend: Node.js + Express
* Database: PostgreSQL
* Container: Docker
* Reverse Proxy: Nginx

## 주요 기능

* 기상 데이터 등록 (CREATE)
* 기상 데이터 조회 (READ)
* 기상 데이터 삭제 (DELETE)

## 실행 방법

```bash
npm install
npm run dev
```

또는 Docker 환경에서 실행

```bash
docker-compose up -d
```

## 데이터베이스

PostgreSQL을 사용하며 기상 정보 테이블을 구성합니다.

## Benchmark

교수님 제공 Benchmark SQL을 활용하여 트랜잭션 및 성능 실험을 진행합니다.
