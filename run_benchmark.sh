#!/bin/bash

mkdir -p results

reset_data() {
    echo "Resetting weather_records data..."

    PGPASSWORD=1234 psql \
      -h localhost \
      -p 5432 \
      -U dweb \
      -d dweb_db \
      -c "TRUNCATE TABLE weather_records RESTART IDENTITY;"

    PGPASSWORD=1234 psql \
      -h localhost \
      -p 5432 \
      -U dweb \
      -d dweb_db \
      -c "VACUUM ANALYZE weather_records;"
}

echo "=== READ COMMITTED ==="
reset_data
pgbench -h localhost -p 5432 -U dweb -d dweb_db -f weather_workload.sql -n -c 10 -j 4 -T 60 > results/result_read_committed_10users.txt 2> results/result_read_committed_10users_err.txt

reset_data
pgbench -h localhost -p 5432 -U dweb -d dweb_db -f weather_workload.sql -n -c 50 -j 8 -T 60 > results/result_read_committed_50users.txt 2> results/result_read_committed_50users_err.txt

reset_data
pgbench -h localhost -p 5432 -U dweb -d dweb_db -f weather_workload.sql -n -c 100 -j 16 -T 60 > results/result_read_committed_100users.txt 2> results/result_read_committed_100users_err.txt

echo "=== SERIALIZABLE ==="
reset_data
pgbench -h localhost -p 5432 -U dweb -d dweb_db -f weather_workload_serializable.sql -n -c 10 -j 4 -T 60 > results/result_serializable_10users.txt 2> results/result_serializable_10users_err.txt

reset_data
pgbench -h localhost -p 5432 -U dweb -d dweb_db -f weather_workload_serializable.sql -n -c 50 -j 8 -T 60 > results/result_serializable_50users.txt 2> results/result_serializable_50users_err.txt

reset_data
pgbench -h localhost -p 5432 -U dweb -d dweb_db -f weather_workload_serializable.sql -n -c 100 -j 16 -T 60 > results/result_serializable_100users.txt 2> results/result_serializable_100users_err.txt

