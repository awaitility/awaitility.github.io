---
title: "Defaults"
description: "Set the defaults for every await."
---

If you don't specify any timeout Awaitility will wait for 10 seconds and then throw a [ConditionTimeoutException](https://static.javadoc.io/org.awaitility/awaitility/%AWAITILITY_VERSION%/org/awaitility/core/ConditionTimeoutException.html) if the condition has not been fulfilled. By default the poll interval and poll delay are 100 milliseconds. You can also specify the default values yourself using:

```java
  Awaitility.setDefaultTimeout(..)
  Awaitility.setDefaultPollInterval(..)
  Awaitility.setDefaultPollDelay(..)
```

You can also configure these defaults using JVM system properties when Awaitility is initialized. The values use ISO-8601 duration format:

```text
-Dawaitility.defaultTimeout=PT5S
-Dawaitility.defaultPollInterval=PT0.1S
-Dawaitility.defaultPollDelay=PT0.2S
```

If a system property cannot be parsed Awaitility falls back to the normal built-in default value. Also note that `Awaitility.reset()` resets the defaults back to the property-derived values when such properties are defined.

You can also reset back to the default values using `Awaitility.reset()`.

## Reading the default values

Since 4.4.0 you can ask Awaitility what its current defaults are. The getters reflect the built-in values, the `awaitility.default*` system properties, and anything you changed with `setDefault*` or `reset()`.

```java
Duration timeout = Awaitility.getDefaultTimeout();             // PT10S unless changed
PollInterval interval = Awaitility.getDefaultPollInterval();   // fixed 100 ms unless changed
Duration delay = Awaitility.getDefaultPollDelay();             // null unless set
```

* `getDefaultTimeout()` returns the maximum wait time.
* `getDefaultPollInterval()` returns the `PollInterval` itself, so it can be a fixed, Fibonacci or any custom interval. If you set a Fibonacci interval, you get the same instance back.
* `getDefaultPollDelay()` returns `null` when no default poll delay has been set. In that case each await derives its delay from the poll interval.

`setDefaultPollDelay(..)` accepts `null` since 4.4.0, meaning "no default poll delay". So you can save the defaults, change them for a block of code, and put them back:

```java
Duration savedTimeout = Awaitility.getDefaultTimeout();
PollInterval savedInterval = Awaitility.getDefaultPollInterval();
Duration savedDelay = Awaitility.getDefaultPollDelay();   // may be null
try {
    Awaitility.setDefaultTimeout(Duration.ofMinutes(1));
    // slow tests
} finally {
    Awaitility.setDefaultTimeout(savedTimeout);
    Awaitility.setDefaultPollInterval(savedInterval);
    Awaitility.setDefaultPollDelay(savedDelay);
}
```

The getters are also handy when a test needs to wait a bit longer than the configured default, for example `atMost(Awaitility.getDefaultTimeout().multipliedBy(2))`.

## Other defaults

Most things you can set on a single await can also be set for all of them. These are the static methods on `Awaitility` that do it:

| What | Methods | More |
| --- | --- | --- |
| Log each evaluation | `setDefaultLogging()`, `setLogging(..)` | [Log each evaluation](/docs/usage/listeners/#log-each-evaluation) |
| Listen to each evaluation | `setDefaultConditionEvaluationListener(..)` | [Listeners](/docs/usage/listeners/) |
| Ignore exceptions | `ignoreExceptionsByDefault()`, `ignoreExceptionByDefault(..)`, `ignoreExceptionsByDefaultMatching(..)` | [Ignore exceptions in every await](/docs/usage/exceptions/#ignore-exceptions-in-every-await) |
| Catch uncaught exceptions from other threads | `catchUncaughtExceptionsByDefault()`, `doNotCatchUncaughtExceptionsByDefault()` | [Uncaught exceptions](/docs/usage/exceptions/#ignoring-uncaught-exceptions) |
| Fail fast | `setDefaultFailFastCondition(..)` | [Fail fast](/docs/usage/fail-fast/) |
| Which thread polls | `pollInSameThread()`, `pollThread(..)`, `pollExecutorService(..)` | [Threads](/docs/usage/threads/) |

A setting on a single await wins over the default. `Awaitility.reset()` puts all of these back, together with the timeout, poll interval and poll delay.
