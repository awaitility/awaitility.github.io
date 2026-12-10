---
title: "Listeners and callbacks"
description: "Follow each evaluation of a condition and run code when an await times out."
---

## Condition Evaluation Listener

Awaitility 1.6.1 introduced the concept of <a href="http://static.javadoc.io/org.awaitility/awaitility/%AWAITILITY_VERSION%/org/awaitility/core/ConditionEvaluationListener.html">Condition Evaluation Listener</a>. This can be used to get information each time a condition has been evaluated by Awaitility. You can for example use this to get the intermediate values of a condition before it is fulfilled. It can also be used for logging purposes. For example:

```java
with().
         conditionEvaluationListener(condition -> System.out.printf("%s (elapsed time %dms, remaining time %dms)\n", condition.getDescription(), condition.getElapsedTimeInMS(), condition.getRemainingTimeInMS())).
         await().atMost(TWO_SECONDS).until(new CountDown(5), is(equalTo(0)));
```

will print the following to the console:

```java
    org.awaitility.AwaitilityJava8Test$CountDown expected (<0> or a value less than <0>) but was <5> (elapsed time 101ms, remaining time 1899ms)
    org.awaitility.AwaitilityJava8Test$CountDown expected (<0> or a value less than <0>) but was <4> (elapsed time 204ms, remaining time 1796ms)
    org.awaitility.AwaitilityJava8Test$CountDown expected (<0> or a value less than <0>) but was <3> (elapsed time 306ms, remaining time 1694ms)
    org.awaitility.AwaitilityJava8Test$CountDown expected (<0> or a value less than <0>) but was <2> (elapsed time 407ms, remaining time 1593ms)
    org.awaitility.AwaitilityJava8Test$CountDown expected (<0> or a value less than <0>) but was <1> (elapsed time 508ms, remaining time 1492ms)
    org.awaitility.AwaitilityJava8Test$CountDown reached its end value of (<0> or a value less than <0>) (elapsed time 610ms, remaining time 1390ms)
```

There's a built-in `ConditionEvaluationListener` for logging called <a href="http://static.javadoc.io/org.awaitility/awaitility/%AWAITILITY_VERSION%/org/awaitility/core/ConditionEvaluationLogger.html">ConditionEvaluationLogger</a> that you can use like this:

```java
with().conditionEvaluationListener(new ConditionEvaluationLogger()).await(). ...
```

Awaitility 4.0.2 introduces three new hooks (default methods) in the `ConditionEvaluationListener` interface:

| Method        | Description   | 
| ------------------ |-------------|
| beforeEvaluation   | Hook that is called before a condition is evaluated |
| exceptionIgnored   | Handle ignored exception that get thrown while condition evaluation |
| onTimeout          | Hook that is called when a condition has timed out      |

As of Awaitility 4.1.0 `ConditionEvaluationLogger` takes a `Consumer<String>` with a pre-assembled logging message. You can use this to for example log intermediary values using slf4j instead of `System.out.println` or log to to disk or a data structure such as `CopyOnWriteArrayList`. For example:

```java
await().conditionEvaluationListener(new ConditionEvaluationLogger(log::info)).until(<some condition>);
```

This will log using the logger `log` instead of printing to the console.

If you only care about the timeout, `onTimeout(..)` is shorter than writing a listener, see the next section.

## Run code when an await times out

Since 4.4.0 you can give Awaitility a callback that runs when an await times out. It runs once, just before the `ConditionTimeoutException` is thrown. This is handy when you want to print logs, dump some state or take a screenshot before the test fails.

```java
await().atMost(10, SECONDS)
       .onTimeout(event -> env.printErrors())
       .untilAsserted(() -> assertThat(runQuery()).containsExactly("expected"));
```

The callback gets a `TimeoutEvent`. It has the same description as the exception message, the elapsed time and the alias:

```java
await("order is shipped").atMost(5, SECONDS)
       .onTimeout(event -> log.warn("{} after {} ms", event.getDescription(), event.getElapsedTimeInMS()))
       .until(() -> order.isShipped());
```

The callback is called in the same cases as `ConditionEvaluationListener#onTimeout`:

* The condition was not fulfilled within the `atMost` time.
* The condition was fulfilled earlier than the `atLeast` time. Then `event.isConditionIsFulfilled()` returns `true`.

It is not called when:

* The condition is fulfilled in time.
* The condition throws an exception that is not ignored. That exception is thrown as is.
* A fail-fast condition fails. You get a `TerminalFailureException` instead.

Good to know:

* The callback is kept when you call `conditionEvaluationListener(..)`, `logging()` or `logging(..)` before or after `onTimeout(..)`. The order does not matter.
* If you also have a condition evaluation listener, its `onTimeout` method is called first, then your callback.
* Calling `onTimeout(..)` again replaces the earlier callback. Passing `null` throws an `IllegalArgumentException`.
* If the callback throws an exception, you still get the `ConditionTimeoutException`. The callback's exception is added to it as a suppressed exception, so you can find it with `getSuppressed()`.
* If the listener's `onTimeout` throws, your callback still runs. You then get the listener's exception instead of the `ConditionTimeoutException`, and an exception from your callback is added to it as suppressed.
* The callback is set per await. There is no global default for it.

The Kotlin DSL has `onTimeout` as an infix function, see [Kotlin](/docs/kotlin/).

## Log each evaluation

Since 4.2.1 you don't need to create the logger yourself. `logging()` prints each evaluation to `System.out`:

```java
await().logging().pollInterval(100, MILLISECONDS).until(() -> counter.get() >= 3);
```

The output looks like this:

```text
Starting evaluation
Condition defined as a lambda expression in MyTest returned false (elapsed time 107 milliseconds, remaining time 9893 milliseconds (last poll interval was 100 milliseconds))
Condition defined as a lambda expression in MyTest returned false (elapsed time 226 milliseconds, remaining time 9774 milliseconds (last poll interval was 100 milliseconds))
Condition defined as a lambda expression in MyTest returned true after 328 milliseconds (remaining time 9672 milliseconds, last poll interval was 100 milliseconds)
```

Ignored exceptions show up as `Exception <message> has been ignored`. If the await times out, the timeout message is logged just before the `ConditionTimeoutException` is thrown.

To log somewhere else, pass a `Consumer<String>`, such as an SLF4J logger:

```java
await().logging(log::info).until(() -> counter.get() >= 3);
```

To log every await in your tests, set it once:

```java
Awaitility.setDefaultLogging();     // to System.out
Awaitility.setLogging(log::info);   // to your own logger
```

This sets the default condition evaluation listener, the same one that `Awaitility.setDefaultConditionEvaluationListener(..)` sets. So whichever of them you call last wins. A listener or `logging(..)` on a single await replaces the default for that await, and `Awaitility.reset()` turns the default logging off again.
