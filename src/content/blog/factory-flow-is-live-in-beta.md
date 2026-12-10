---
title: Factory Flow is live, and in beta
description: Live production monitoring for any machine with a part counter. Here's what's ready today, what "beta" means, and how to try it free for 14 days, then get 50% off for life.
date: 2026-12-09
category: product
author: Factory Flow Team
tags: [launch, beta]
featured: true
cover: /blog/factory-flow-beta.jpg
coverAlt: Factory Flow logo with a Beta tag
draft: true
---

Factory Flow is open for sign-ups, and every plan starts with a 14-day free trial. If you run machines with a PLC, OPC UA, MQTT, or Modbus connection, or anything that can send a part count, you can have live cycle time, downtime, and OEE on screen within a few days.

We're launching as a **beta**. The product is in daily use, but it's still early, and we want the first teams on it to help shape what comes next.

## Why we built it

Most plants we talked to fell into one of two camps. Some were still timing cycles with a stopwatch and rebuilding the week in a spreadsheet. Others had bought monitoring systems that took months of integration work before anyone saw a number.

We wanted something in between: connect a machine, see what it's doing, and know where the lost time is going. No new sensors, no long project, no consultants.

## What's ready today

All you need is a part counter. From one count signal per machine, Factory Flow works out:

- **Cycle time**: every cycle compared against the expected time, live, so you catch drift before it backs up the line.
- **OEE**: Availability, Performance, and Quality, calculated as data comes in rather than after the shift.
- **Downtime**: every stop captured and categorized automatically, with MTBF and MTTR.
- **Production and pace**: live counts against the shift target, with a projection to end of shift.
- **Loss breakdown**: every missing part traced back to downtime, slow cycles, or scrap.
- **Line and facility views**: compare lines side by side, or see the whole floor on a 3D layout map.
- **Threshold alerts**: get notified when OEE, cycle time, or a stop crosses a limit you set.

To connect your machines, you can use **Factory Flow Gateway** (included with Pro and Enterprise), which reads from your equipment without writing code. Or send counts straight to the **Factory Flow API**, which is available on every plan.

## Safe to put on your network

The Gateway is read-only. It never writes to your PLCs, controllers, or machines. It only makes outbound connections, so there are no firewall ports to open. Everything is encrypted in transit, and every organization gets its own isolated workspace.

## What "beta" means

You get the full product: live dashboards, alerts, the Gateway, and the API. You also get a direct line to the people building it.

In return, expect things to keep moving. Screens will get refined, new features will land often, and now and then something will change based on what early teams tell us. If something doesn't work the way you need, we want to hear about it. Email [support@factoryflow.io](mailto:support@factoryflow.io) and you'll get a reply from the team, not a ticket queue.

## Try it free, then 50% off for life

Every plan starts with a **14-day free trial**. You add a card at checkout, but you aren't charged until the trial ends, and if you cancel before then you pay nothing. Two weeks is usually enough to connect a machine and see a few shifts of real data before you decide. You can also switch plans during the trial if you find you need Pro's alerts or Gateway.

Teams that sign up during the beta also get **50% off their subscription for life** once the trial ends. That covers every plan, from Basic at $199 CAD/month through Enterprise. You can cancel any time.

## Get started

- **[Start your free trial](https://app.factoryflow.io/register)** and connect your first machine.
- **[Try the live demo](https://demo.factoryflow.io/login?demo=1)** to explore it with sample data first.
- **[Read the docs](https://docs.factoryflow.io)** for setup guides and the API reference.

Thanks for being early. We're looking forward to seeing what your lines are really doing.
