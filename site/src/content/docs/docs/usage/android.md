---
title: "Android"
description: "What Awaitility needs to run in Android tests."
---

Awaitility uses `java.time` (for example `java.time.Duration` and `java.time.temporal.ChronoUnit`). Android has these classes from API level 26 (Android 8.0). So instrumented tests (`androidTestImplementation`) that use Awaitility need a device or emulator with API level 26 or higher. On older devices the tests fail when Awaitility tries to load these classes. Local unit tests that run on the JVM (`testImplementation`) are not affected.
