---
title: "Assertions"
description: "Wait until an AssertJ, Hamcrest or JUnit assertion passes."
---

<a id="example-8---using-assertj-or-fest-assert"></a>
<a id="using-assertj-or-fest-assert"></a>

`untilAsserted` runs an assertion again and again until it passes. Any assertion that throws when it fails works, such as [AssertJ](https://assertj.github.io/doc/), Hamcrest's `MatcherAssert.assertThat` or JUnit's `assertEquals`. With AssertJ:

```java
await().atMost(5, SECONDS).untilAsserted(() -> assertThat(fakeRepository.getValue()).isEqualTo(1));
```

If the assertion still fails when the time is up, the `ConditionTimeoutException` includes the assertion's own message, so you see the last value:

```text
org.awaitility.core.ConditionTimeoutException: Assertion condition defined as a lambda expression in RepositoryTest
expected: 1
 but was: 0 within 5 seconds.
```

As of Awaitility 4.3.0 you can also do:

```java
await().atMost(5, SECONDS).untilAsserted(fakeRepository::getValue, value -> assertThat(value).isEqualTo(1));
```

Here the first argument gets the value and the second asserts on it.

The code you pass to `untilAsserted` may throw checked exceptions, see [Checked exceptions in Runnable lambda expressions](/docs/usage/exceptions/#checked-exceptions-in-runnable-lambda-expressions). To stop waiting as soon as an assertion about something else fails, see [fail-fast conditions](/docs/usage/fail-fast/).
