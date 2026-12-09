---
title: How we run live factory analytics on Laravel Cloud and TimescaleDB
description: Factory Flow turns a part count from every machine into live OEE. Here's how the app runs on Laravel Cloud, why the time-series data lives in TimescaleDB, and how the two fit together.
date: 2026-12-09
category: engineering
author: Factory Flow Team
tags: [laravel, laravel-cloud, timescaledb, architecture]
draft: true
---

> **Outline: draft only.** Target is 1,000+ words for the Laravel Cloud Writer Program. Replace every **TODO** with real details; keep it specific. Delete this note before publishing.

## Intro (~100 words)

- What Factory Flow does in one paragraph: a part count from each machine becomes live cycle time, downtime, and OEE.
- The engineering problem: a steady stream of small writes from many machines, and dashboards that need answers in real time.
- What this post covers: what runs on Laravel Cloud, what doesn't, and why.

## The shape of the data (~150 words)

- One count signal per machine, arriving via Factory Flow Gateway or the API.
- **TODO:** rough volume: machines per customer, how often counts arrive, rows per day.
- Why this is a time-series problem: almost every query is "this machine, this time window, bucketed."

## What runs on Laravel Cloud (~250 words)

- **TODO:** Laravel version, and which parts of the app run here (web app, API, queue workers, scheduler).
- **TODO:** how ingest works: does the Gateway post to a Laravel API endpoint? Are writes queued or inline?
- **TODO:** what you rely on from Laravel Cloud: autoscaling, queue workers, deploys from Git, preview environments, caching, and anything else you use.
- What it replaced, or what you'd otherwise be managing yourself.

## Why TimescaleDB, and why it lives elsewhere (~250 words)

- Why TimescaleDB: hypertables, `time_bucket()` for cycle-time and OEE rollups, continuous aggregates, compression, retention policies.
- **TODO:** where it's hosted (Timescale Cloud, self-managed, another provider) and why it isn't on Laravel Cloud. For example, the extension isn't offered there, or you need control over tuning and storage.
- **TODO:** how Laravel connects to it: a second database connection in `config/database.php`, region and latency, TLS, connection pooling.
- **TODO:** a short example: a continuous aggregate or a `time_bucket` query behind a real dashboard panel.

## Making them work together (~150 words)

- **TODO:** keeping latency low between Laravel Cloud and the database (same region? pooling?).
- **TODO:** migrations: how you handle hypertables and aggregates from Laravel migrations.
- **TODO:** what broke or surprised you, and how you fixed it. One honest story here makes the post.

## What we'd do differently (~100 words)

- **TODO:** one or two lessons for someone building something similar.

## Wrap-up (~50 words)

- Summary of the setup in two sentences.
- Link to [Factory Flow](https://factoryflow.io) and the [live demo](https://demo.factoryflow.io/login?demo=1).
