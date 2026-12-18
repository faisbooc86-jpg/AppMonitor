import argparse
import asyncio
import json
import statistics
import time
from datetime import datetime, timezone

import httpx


def percentile(values: list[float], percentile_value: float) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    index = max(0, min(len(ordered) - 1, round((len(ordered) - 1) * percentile_value)))
    return ordered[index]


async def run_load_test(
    base_url: str,
    requests: int,
    concurrency: int,
    username: str,
    password: str,
) -> dict:
    timeout = httpx.Timeout(30.0)

    async with httpx.AsyncClient(base_url=base_url, timeout=timeout) as client:
        login_response = await client.post(
            "/auth/login",
            data={"username": username, "password": password},
        )
        login_response.raise_for_status()
        token = login_response.json()["access_token"]

        headers = {"Authorization": f"Bearer {token}"}
        semaphore = asyncio.Semaphore(concurrency)

        async def send_request() -> tuple[bool, float]:
            async with semaphore:
                started = time.perf_counter()
                try:
                    response = await client.get("/monitors/", headers=headers)
                    elapsed = (time.perf_counter() - started) * 1000
                    return 200 <= response.status_code < 400, elapsed
                except httpx.HTTPError:
                    elapsed = (time.perf_counter() - started) * 1000
                    return False, elapsed

        started_at = time.perf_counter()
        results = await asyncio.gather(*(send_request() for _ in range(requests)))
        duration = time.perf_counter() - started_at

    successful = sum(1 for success, _ in results if success)
    latencies = [latency for _, latency in results]

    return {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "base_url": base_url,
        "endpoint": "/monitors/",
        "requests": requests,
        "concurrency": concurrency,
        "duration_seconds": round(duration, 3),
        "requests_per_second": round(requests / duration, 2),
        "successful_requests": successful,
        "failed_requests": requests - successful,
        "latency_ms": {
            "average": round(statistics.fmean(latencies), 2),
            "minimum": round(min(latencies), 2),
            "p95": round(percentile(latencies, 0.95), 2),
            "maximum": round(max(latencies), 2),
        },
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="AppMonitor API load test")
    parser.add_argument("--url", default="http://127.0.0.1:8000")
    parser.add_argument("--requests", type=int, default=500)
    parser.add_argument("--concurrency", type=int, default=20)
    parser.add_argument("--username", default="admin")
    parser.add_argument("--password", default="admin")
    parser.add_argument("--output", help="Optional JSON result file")
    args = parser.parse_args()

    result = asyncio.run(
        run_load_test(
            args.url,
            args.requests,
            args.concurrency,
            args.username,
            args.password,
        )
    )
    print(json.dumps(result, ensure_ascii=False, indent=2))

    if args.output:
        with open(args.output, "w", encoding="utf-8") as output_file:
            json.dump(result, output_file, ensure_ascii=False, indent=2)
            output_file.write("\n")


if __name__ == "__main__":
    main()
