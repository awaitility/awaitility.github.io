---
title: "Timeouts and durations"
description: "Set how long to wait, how long at least, and how long a value must hold."
---

## At most

Every await has a timeout. If you don't set one, it's 10 seconds (see [Defaults](/docs/usage/defaults/)). Set your own with `atMost`:

```java
await().atMost(5, SECONDS).until(() -> orders.stateOf(orderId) == SHIPPED);
```

`atMost` also takes a `java.time.Duration`, such as `atMost(Duration.ofSeconds(5))`, and `timeout(..)` does the same thing. If the condition isn't fulfilled in time, Awaitility throws a `ConditionTimeoutException` and the test fails.

<a id="example-6---advanced"></a>
<a id="advanced"></a>

## Name an await

If a test has several awaits, give each one a name, an alias, so a timeout tells you which one failed. Pass it to `await(..)`:

```java
await("order shipped").atMost(5, SECONDS).until(() -> orders.stateOf(orderId) == SHIPPED);
```

You can also specify an alias like this:

```java
await().with().alias("my alias"). ..
```

Use a poll interval of 100 milliseconds with an initial delay of 20 milliseconds until customer status is equal to "REGISTERED". This example also uses a named await by specifying an alias ("customer registration"). This makes it easy to find out which await statement that failed if you have multiple awaits in the same test.

```java
with().pollInterval(ONE_HUNDRED_MILLISECONDS).and().with().pollDelay(20, MILLISECONDS).await("customer registration").until(
            customerStatus(), equalTo(REGISTERED));
```

To use a non-fixed poll interval refer to the [poll interval](/docs/usage/polling/) documentation.

### Timeout message

An alias tells you which await failed. Sometimes you also want to know what the system looked like when it failed. Use `timeoutMessage` for that (since 4.4.0):

```java
await().atMost(5, SECONDS)
       .timeoutMessage(() -> "Order " + orderId + " was in state " + orders.stateOf(orderId))
       .until(() -> orders.stateOf(orderId) == SHIPPED);
```

If the condition is not fulfilled in time, your text is added on a new line after the normal timeout message:

```
org.awaitility.core.ConditionTimeoutException: Condition with lambda expression in com.example.OrderTest was not fulfilled within 5 seconds.
Order 42 was in state PENDING
```

Some things to know:

* The supplier is only called when the await times out (or an `atLeast` constraint is violated), and then only once. So it sees the state at the moment of failure, and it costs nothing when the await succeeds.
* The text is added to the normal message. It does not replace it. The alias and the "expected X but was Y" part are kept.
* It works with `until`, `untilAsserted`, `untilAtomic`, `untilAdder` and the other `until` methods, and with an alias.
* The same text is added when an `atLeast` constraint is violated, and a `ConditionEvaluationListener` gets the full message in `onTimeout`.
* Fail-fast failures and exceptions thrown by the condition keep their own messages. The text is only added to timeouts.
* If the supplier returns `null` or an empty string, nothing is added.
* If the supplier throws an exception, you still get the `ConditionTimeoutException` with the normal message. The exception from the supplier is added to it as a suppressed exception.
* Calling `timeoutMessage(null)` removes a supplier you set earlier in the same statement.

For a fixed name, use an alias instead. The Kotlin DSL has this as `withTimeoutMessage`, see [Kotlin](/docs/kotlin/).

<a id="example-11---at-least"></a>

## At Least

You can instruct Awaitility wait *at least* a certain amount of time. For example:

```java
await().atLeast(1, SECONDS).and().atMost(2, SECONDS).until(value(), equalTo(1));
```

In case the condition is fulfilled before the duration specified by `atLeast` an exception is thrown indicating that the condition shouldn't be completed earlier than the specified duration.

<a id="assert-that-a-value-is-maintained"></a>

## Assert that a value is maintained

As of Awaitility 4.0.2 you can assert that a value is maintained for a period of time. For example, to make sure that a value in a repository keeps a specific value continuously for at least 800 milliseconds, within at most 1500 milliseconds:

```java
await().during(800, MILLISECONDS).atMost(1500, MILLISECONDS).until(() -> myRepository.findById("id"), equalTo("something"));
```

Awaitility waits for at most 1500 milliseconds. During that time `myRepository.findById("id")` must be equal to "something" for an unbroken period of at least 800 milliseconds. If the value changes in between, the period starts over. (The condition is checked at each poll, so "unbroken" means at every poll in that period.)

### How `during` and the timeout work together

The `during` period starts at the first evaluation that succeeds. That evaluation never happens before the poll delay (100 milliseconds by default). The timeout, on the other hand, counts from the start of the await. So the timeout must leave room for the poll delay plus the `during` period.

As of Awaitility 4.4.0:

* If you don't set a timeout yourself, Awaitility adds the `during` period to the default timeout. With the default timeout of 10 seconds, `during(10, SECONDS)` gets 20 seconds in total, so this works:

  ```java
  await().during(10, SECONDS).until(() -> myRepository.findById("id"), equalTo("something"));
  ```

  This also applies to a default timeout set with `Awaitility.setDefaultTimeout(..)` or the `awaitility.defaultTimeout` system property. A default timeout of forever stays forever.

* If you set a timeout yourself (`atMost`, `timeout`, `between` or `waitAtMost`), Awaitility uses it as is. If the timeout minus the poll delay is not larger than the `during` period, the condition can never be fulfilled. Awaitility then fails at once with a `ConditionTimeoutException` that says so, instead of polling until the timeout. For example:

  ```java
  // Fails at once: the condition would need to hold for 5 seconds, but only 900 ms are left after the poll delay
  await().atMost(1, SECONDS).pollDelay(100, MILLISECONDS).during(5, SECONDS).until(..);
  ```

  The message tells you what to change:

  ```
  Condition can never be fulfilled: during(5 seconds) needs the condition to hold for longer than atMost(1 second) minus pollDelay(100 milliseconds) allows. Use an atMost larger than 5 seconds 100 milliseconds, or leave atMost unset so that the default timeout is extended by the during period.
  ```

  This failure goes through the normal timeout path, so a `ConditionEvaluationListener`, `onTimeout(..)` and `untilOrTimeout(..)` see it like any other timeout.

  Pick a timeout comfortably larger than the poll delay plus the `during` period. It also needs room for at least one poll interval after the `during` period has passed, since that is when Awaitility can see that the condition held long enough.

If the last poll before the timeout found the condition fulfilled, but it had not held for the whole `during` period yet, the error message says so, for example "Condition was fulfilled but did not remain fulfilled for 800 milliseconds within 1 second 500 milliseconds." In other cases you get the usual "was not fulfilled" message.

### Make sure something does not happen

`during` together with a [fail-fast condition](/docs/usage/fail-fast/) lets you check that something does *not* happen for a while, and fail at once if it does. For example, after shutting down a scheduler, check that a counter stays at 14 for 70 seconds:

```java
await().during(70, SECONDS)
       .failFast("Counter changed after shutdown", () -> counter.get() != 14)
       .until(() -> counter.get() == 14);
```

Since no timeout is set, the default timeout is extended by the `during` period, so this passes after about 70 seconds if the counter never changes. If it changes, the fail-fast condition throws a `TerminalFailureException` at the next poll.

## Awaiting without throwing on timeout

Sometimes a timeout is not a test failure. You may want to log what you saw, retry something, or make a softer assertion. Before 4.4.0 you had to catch `ConditionTimeoutException` yourself. Now you can use `untilOrTimeout` instead of `until`. It waits in exactly the same way, but it returns an [AwaitResult](https://static.javadoc.io/org.awaitility/awaitility/%AWAITILITY_VERSION%/org/awaitility/core/AwaitResult.html) instead of throwing when time runs out. It only changes what happens at the timeout. Exceptions thrown by your condition still end the await like with `until`, unless you ignore them with `ignoreExceptions()`:

```java
AwaitResult<Integer> result = await().atMost(Duration.ofSeconds(2))
                                     .untilOrTimeout(repository::count, is(greaterThan(2)));

if (result.isSuccess()) {
    int count = result.getValue();       // the value that matched
} else {
    Integer lastSeen = result.getValue(); // the last value Awaitility saw, it did NOT match
    log.warn(result.getCause().getMessage());
}
```

`AwaitResult` (in `org.awaitility.core`) has these methods:

* `isSuccess()` is `true` if the condition was fulfilled in time.
* `getValue()` is the matched value on success. On failure it is the last value that Awaitility observed, which did not match. It is `null` if the supplier never returned a value.
* `getCause()` is the `ConditionTimeoutException` that `until` would have thrown, with the same message. It is `null` on success.
* `orElseThrow()` returns the value on success and throws the `ConditionTimeoutException` on failure, so you can inspect a result first and still fail the test the normal way.

All the core forms are available:

```java
AwaitResult<Integer> r1 = await().untilOrTimeout(repository::count, is(2));                         // Hamcrest matcher
AwaitResult<Integer> r2 = await().untilOrTimeout(repository::count, count -> count == 2);           // Predicate
AwaitResult<Boolean> r3 = await().untilOrTimeout(() -> repository.count() == 2);                    // Callable<Boolean>, value is the last Boolean
AwaitResult<Void>    r4 = await().untilAssertedOrTimeout(() -> assertThat(repository.count()).isEqualTo(2)); // value is always null
```

Only the timeout becomes a failed result. A violated `atLeast` constraint counts as a timeout too, so it is also a failed result (then `getValue()` is the value that matched too early). Everything else is thrown just like with `until`:

* a `TerminalFailureException` from `failFast(..)`,
* an exception thrown by the condition that you have not told Awaitility to ignore,
* an uncaught exception from another thread (when Awaitility catches uncaught exceptions),
* an `IllegalArgumentException` for invalid settings, such as a poll delay longer than the timeout,
* a `ConditionTimeoutException` from another await nested inside your condition.

A `ConditionEvaluationListener` and an `onTimeout(..)` callback are notified in the same way as for `until`, so they are still called once on timeout.

The Kotlin DSL has `untilOrTimeout` and `untilAssertedOrTimeout`, see [Kotlin](/docs/kotlin/).

## Wait without a timeout

`forever()` waits until the condition is fulfilled, however long that takes:

```java
await().forever().until(() -> job.isDone());
```

Be careful with it. If the condition is never fulfilled, the test hangs. It works best together with something else that can end the wait, such as a [fail-fast condition](/docs/usage/fail-fast/) or a timeout on the test itself, such as JUnit's `@Timeout`:

```java
await().forever().failFast("Job failed", () -> job.hasFailed()).until(() -> job.isDone());
```

## Durations

Awaitility uses `java.time.Duration` everywhere. The [Durations](https://static.javadoc.io/org.awaitility/awaitility/%AWAITILITY_VERSION%/org/awaitility/Durations.html) class contains some predefined values that you can import statically from `org.awaitility.Durations`:

`ONE_MILLISECOND`, `ONE_HUNDRED_MILLISECONDS`, `TWO_HUNDRED_MILLISECONDS`, `FIVE_HUNDRED_MILLISECONDS`, `ONE_SECOND`, `TWO_SECONDS`, `FIVE_SECONDS`, `TEN_SECONDS`, `ONE_MINUTE`, `TWO_MINUTES`, `FIVE_MINUTES`, `TEN_MINUTES` and `FOREVER`.

For example:

```java
await().atMost(FIVE_SECONDS).pollInterval(ONE_HUNDRED_MILLISECONDS).until(..);
```

These are plain `java.time.Duration` instances, so for anything else use the `java.time.Duration` methods directly:

```java
Duration duration = Duration.ofSeconds(5).plusMillis(17); // 5017 milliseconds
```

Durations are immutable, so `plus..`, `minus..` and `multipliedBy(..)` return a new instance. This is mostly useful when you write your own [poll interval](/docs/usage/polling/).

Before Awaitility 4.0 there was a class called `org.awaitility.Duration`. It's gone. If you're upgrading old code, use `java.time.Duration` and the constants in `org.awaitility.Durations` instead (see the [4.0.0 release notes](/release-notes/4-0/)).
