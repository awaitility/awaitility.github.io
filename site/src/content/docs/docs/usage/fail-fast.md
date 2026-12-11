---
title: "Fail-fast conditions"
description: "Stop waiting as soon as a state shows the condition can never hold."
---

Awaitility (as of version 4.1.0) supports something called "fail-fast conditions". This is a special condition that, if fulfilled, will throw a `org.awaitility.core.TerminalFailureException` immediately, thus failing the test. This is good when you have a condition that you know beforehand should never be evaluated to `true`. So instead of waiting the full duration of a normal condition evaluation period, the test will fail-fast if this condition evaluates to `true`. For example:

```java
await().timeout(Duration.ofSeconds(5))
       .failFast(() -> orders.findById(1234).state == PAID)
       .until(() -> orders.findById(1234).state == VOIDED);
```

This will fail-fast if the state of order 1234 is ever equal to "PAID" during the 5-second evaluation of the condition specified in "until".

If you want a more descriptive error message you can supply a "fail-fast reason":

```java
.. .failFast("Order should never be considered paid when it's voided", () -> orders.findById(1234).state == PAID)
```

As of 4.2.0, you can also use assertions for fail-fast conditions:

```java
await().timeout(Duration.ofSeconds(5))
       .failFast("Order should never be considered paid when it's voided", 
                 () -> assertThat(orders.findById(1234).state).isNotEqualTo(PAID))
       .until(() -> orders.findById(1234).state == VOIDED);
```

Note that this works the other way round from a boolean fail-fast condition. The assertion describes what must stay true, and Awaitility fails fast as soon as the assertion fails. So the example asserts that the state is *not* `PAID`.

This will include both the message ("Order should never be considered paid when it's voided") and the `AssertionError` provided by assertj (or your assertion library of choice) for better error details.

It's also possible to configure a fail-fast reason globally for all tests:

```java
Awaitility.setDefaultFailFastCondition(something::thatReturnsTrueOrFalse);
Awaitility.setDefaultFailFastCondition(() -> assertThat(something).isNotEqualTo("error"));
```

## Fail-fast reason with current state

A fixed reason like `"System crash"` tells you that the fail-fast condition triggered, but not what the system looked like at that moment. Since 4.4.0 you can use `failFastWithReason` and pass a `Supplier<String>` instead of a `String`. Awaitility then builds the reason when the fail-fast condition triggers:

```java
await().atMost(1, MINUTES)
       .failFastWithReason(() -> "Order failed, last known state: " + order.state(), () -> order.state() == FAILED)
       .until(() -> order.state() == SHIPPED);
```

If the order fails, you get a `TerminalFailureException` with a message such as `Order failed, last known state: FAILED (payment declined)`.

The supplier is only called when the fail-fast condition triggers. If the wait succeeds, or times out, the supplier is never called. So it's fine to put something slow or verbose in it, like dumping an object to a string.

It works the same way with a fail-fast assertion:

```java
await().atMost(1, MINUTES)
       .failFastWithReason(() -> "Workflow failed. Last known state:\n" + workflow.toPrettyString(),
                           () -> assertThat(workflow.get("phase")).isNotEqualTo("Failed"))
       .untilAsserted(...);
```

Here the assertion error is the cause of the `TerminalFailureException`.

Some details:

* If the supplier is `null` or returns `null`, Awaitility uses the reason it would use without one. That's `Fail fast condition triggered` for a condition and the assertion's own message for an assertion.
* If the supplier throws, you still get the `TerminalFailureException`. Its message is the default reason followed by a note that the supplier failed, and the supplier's exception is attached as a suppressed exception.
* The existing `failFast(String, ..)` methods work as before.

The Kotlin DSL has `failFast`, `failFastWithReason` and `failFastAsserted`, see [Kotlin](/docs/kotlin/).
