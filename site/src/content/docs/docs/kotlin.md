---
title: "Kotlin"
description: "Extension functions that make Awaitility read naturally in Kotlin."
---

Awaitility has a support module called `awaitility-kotlin` that contains a file called `AwaitilityKt` (in package `org.awaitility.kotlin` which contains some useful extension functions.

## `untilCallTo`

Import this extension function (`import org.awaitility.kotlin.untilCallTo`) and then you can write tests like this:

```kotlin
val myRepository : MyRepository = ...

// Wait until call to myRepository.count() is equal to 3
await().untilCallTo { myRepository.count() } matches { count -> count == 3 }
```

As of 3.1.5 you can also use the `has` function in combination with `matches` if you want to more easily test for properties in data class. For example if you have a data class defined like this:

```kotlin
data class Data(var state: String)
```

Then you can test e.g. that `state` is updated to "hello":

```kotlin
val data = await untilCallTo { myDataRepository.findById("dataId") } has {
     state == "hello"
}
```

This is the same as doing this:

```kotlin
await untilCallTo { myDataRepository.findById("dataId") } matches { data ->
     data?.state == "hello"
}
```

## untilNull/untilNotNull

Import extension function `untilNull` (`import org.awaitility.kotlin.untilNull`) to wait until a value is `null`:

```kotlin
await untilNull { myDataRepository.findById("id") }
```

Likewise import extension function `untilNotNull` (`import org.awaitility.kotlin.untilNotNull`) to wait until a value is not `null`:

```kotlin
val data = await untilNotNull { myDataRepository.findById("id") }
```

## Other Examples

As of version 3.1.2 you can also do for example:

```kotlin
await withPollInterval ONE_HUNDRED_MILLISECONDS ignoreException IllegalArgumentException::class untilAsserted  {
    assertThat(fakeRepository.value).isEqualTo(1)
}
```

or

```kotlin
await withAlias "Kotlin Test" ignoreExceptionsInstanceOf
      IllegalArgumentException::class withPollDelay ONE_HUNDRED_MILLISECONDS withPollInterval
      fibonacci().with().offset(1).and().timeUnit(MILLISECONDS) atLeast TWO_HUNDRED_MILLISECONDS atMost
      ONE_MINUTE untilCallTo { fakeRepository.value } matches { it == 1 }
```

The examples below use `import org.awaitility.kotlin.*` and `import kotlin.time.Duration.Companion.seconds`.

## More of the DSL

Most settings in the Java API have an infix version in Kotlin. Here are a few that the rest of this page doesn't show:

```kotlin
// Log each evaluation, here to an SLF4J logger
await logging { log.info(it) } until { repository.count() == 2 }

// Wait for an AtomicBoolean
await atMost 5.seconds untilTrue ready
await untilFalse busy

// Ignore exceptions that match a predicate
await ignoreExceptionsMatching { it is IOException } until { repository.count() == 2 }

// Poll in a thread or executor of your own
await pollThread { Thread(it, "poller") } until { repository.count() == 2 }
await pollExecutorService executor until { repository.count() == 2 }
```

`with`, `given`, `then`, `and` and `forever` are properties, so they don't need parentheses. `forever` waits without a timeout (see [Wait without a timeout](/docs/usage/timeouts/#wait-without-a-timeout)):

```kotlin
await.forever failFast { job.failed } until { job.done }
```

## during

`during` checks that a condition holds continuously for a period of time (see [Assert that a value is maintained](/docs/usage/timeouts/#assert-that-a-value-is-maintained) for details):

```kotlin
await during 10.seconds until { repository.count() == 2 }
```

As of 4.4.0 this works with the default timeout. If you don't set `atMost` yourself, the default timeout is extended by the `during` period, so the example above gets 20 seconds in total. If you do set `atMost` and it is too short to fit the poll delay plus the `during` period, the await fails at once with a `ConditionTimeoutException` that says why:

```kotlin
// Fails at once: 1 second minus the poll delay can never fit 5 seconds
await atMost 1.seconds during 5.seconds until { repository.count() == 2 }
```

## Timeout message

As of 4.4.0 you can add your own text to the timeout message with `withTimeoutMessage`. The lambda is only called if the await times out, so it can describe the state at that moment. The text is added on a new line after the normal message:

```kotlin
await atMost 5.seconds withTimeoutMessage { "Order state was ${orders.stateOf(orderId)}" } until { orders.stateOf(orderId) == SHIPPED }
```

See [Timeout message](/docs/usage/timeouts/#timeout-message) for the details.

## onTimeout

As of 4.4.0 you can run code once when an await times out, just before the `ConditionTimeoutException` is thrown. For example to print logs before the test fails:

```kotlin
await atMost 5.seconds onTimeout { env.printErrors() } until { order.isShipped() }
```

The lambda gets a `TimeoutEvent`, so you can also use the message:

```kotlin
await atMost 5.seconds onTimeout { event -> println(event.description) } until { order.isShipped() }
```

It is not called when the condition throws, or when a fail-fast condition fails. See [Run code when an await times out](/docs/usage/listeners/#run-code-when-an-await-times-out).

## untilOrTimeout and untilAssertedOrTimeout

As of 4.4.0 you can wait without getting an exception on timeout. `untilOrTimeout` and `untilAssertedOrTimeout` return an `AwaitResult` instead:

```kotlin
val result = await atMost 2.seconds untilOrTimeout { repository.count() == 2 }
if (!result.isSuccess) {
    println(result.cause.message)
}

val asserted = await atMost 2.seconds untilAssertedOrTimeout {
    assertThat(repository.count()).isEqualTo(2)
}
```

For `untilOrTimeout`, `result.value` is the last `Boolean` the lambda returned. For `untilAssertedOrTimeout` it is always `null`. Only the timeout becomes a failed result. Fail-fast failures and exceptions that are not ignored are still thrown.

For a supplier and a predicate, call the Java method directly:

```kotlin
val result = await.atMost(Duration.ofSeconds(2)).untilOrTimeout({ repository.count() }) { it == 2 }
```

See [Awaiting without throwing on timeout](/docs/usage/timeouts/#awaiting-without-throwing-on-timeout).

## untilThrown and untilThrownExactly

As of 4.4.0 you can wait until some code throws an exception. The exception type is a type parameter, and you get the exception back:

```kotlin
val e = await.atMost(5.seconds).untilThrown<IOException> { client.fetch("/status") }
```

`untilThrown<T>` also matches subclasses of `T`. `untilThrownExactly<T>` only matches `T` itself. If the code returns normally, Awaitility keeps polling. Any other exception fails the wait right away unless you ignore it, for example with `ignoreException IllegalStateException::class`. These two are not infix functions, since an infix call can't take a type parameter. See [Wait until an exception is thrown](/docs/usage/exceptions/#wait-until-an-exception-is-thrown).

## Fail fast

As of 4.4.0 the Kotlin DSL supports [fail-fast conditions](/docs/usage/fail-fast/). If the fail-fast condition says the await can never succeed, Awaitility stops at once and throws a `TerminalFailureException`, instead of waiting for the timeout:

```kotlin
await atMost 1.minutes failFast { workflow.phase == "Failed" } until { workflow.phase == "Done" }
```

The fail-fast condition is true when the workflow is in a state it cannot recover from (`minutes` comes from `kotlin.time.Duration.Companion.minutes`).

To add a reason to the exception, use `failFastWithReason`. The reason becomes the exception message:

```kotlin
await.failFastWithReason("Workflow failed") { workflow.phase == "Failed" } until { workflow.phase == "Done" }
```

You can also use an assertion library. Here the await fails fast when the assertion throws:

```kotlin
await failFastAsserted {
    assertThat(workflow.phase).isNotEqualTo("Failed")
} untilAsserted {
    assertThat(workflow.phase).isEqualTo("Done")
}
```

This form takes a reason too: `await.failFastAsserted("Workflow failed") { ... }`.

Why the different names? In Kotlin, `await.failFast { .. }` and `await.failFast("reason") { .. }` with a bare lambda would be ambiguous between the Java `failFast(..)` overloads (one takes a `Callable`, the other a `ThrowingRunnable`), and a lambda returning `Boolean` and one returning `Unit` can't share a name. So the Kotlin names are `failFast` (condition), `failFastWithReason` (condition with a reason) and `failFastAsserted` (assertion, with or without a reason). Calls like `failFast(Callable { .. })` still go to the Java methods.

Use the following Maven dependency:

```xml
<dependency>
    <groupId>org.awaitility</groupId>
    <artifactId>awaitility-kotlin</artifactId>
    <version>${awaitility.version}</version>
</dependency>
```

## Example

* [Kotlin Example](https://github.com/awaitility/awaitility/blob/master/awaitility-kotlin/src/test/kotlin/org/awaitility/kotlin/KotlinTest.kt)
