# 1단계: 빌드 환경 세팅
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# 2단계: Nginx를 활용한 실행 환경 세팅
FROM nginx:alpine
# 빌드된 결과물을 Nginx가 서빙할 폴더로 복사
COPY --from=builder /app/dist /usr/share/nginx/html
# custom nginx 설정 적용
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]