---
title: "Common pitfalls"
description: "Mistakes that make awaits time out, pass when they shouldn't, or break other tests."
---

Most problems with Awaitility come from a few mistakes that are easy to make. If an await times out and you can't see why, or a test fails only when it runs together with other tests, check these first.

## The condition can't see the change

Awaitility checks the condition in another thread. It does nothing to make your code thread-safe, so if the other thread writes to a plain field, the condition may never see the new value and the await times out:

```java
private boolean done; // not volatile, so another thread may never see the change

await().until(() -> done);
```

Use thread-safe types for state that two threads share, such as a `volatile` field, `AtomicBoolean`, `AtomicInteger` or `ConcurrentHashMap`:

```java
private final AtomicBoolean done = new AtomicBoolean();

await().untilTrue(done);
```

See [Threads](/docs/usage/threads/#important).

## A Long compared with an Integer never matches

Hamcrest's `equalTo` uses `equals`, and `Long.valueOf(5)` doesn't equal `Integer.valueOf(5)`. When the condition returns a `long` and the matcher gets an `int`, the code still compiles, but the await always times out, even when the counter reaches 5:

```java
AtomicLong counter = new AtomicLong();

await().until(() -> counter.get(), equalTo(5));  // never matches
await().until(() -> counter.get(), equalTo(5L)); // matches
```

Write the expected value with an `L`, or use a predicate such as `count -> count == 5`, where Java compares the numbers.

## The condition is already true

If the condition holds before the work you wait for has happened, the await passes at once and the test checks nothing. A common case is a count that has to change:

```java
publish(new AddUserMessage("Awaitility Rocks"));
await().until(() -> userRepository.size() >= 0); // always true
```

Wait for the value the work produces, such as `userRepository.size() == 1`. If what you want to check is that something does *not* happen, use `during`, see [Make sure something does not happen](/docs/usage/timeouts/#make-sure-something-does-not-happen).

## Ignoring every exception hides the real error

`ignoreExceptions()` turns every exception into "not yet". If the condition throws because of a bug, you only see a timeout after the full wait. Ignore the type you expect instead, for example `ignoreException(ConnectException.class)`, see [Ignoring Exceptions](/docs/usage/exceptions/#ignoring-exceptions). To see what was ignored, add `logging()`, which prints a line for each ignored exception, see [Log each evaluation](/docs/usage/listeners/#log-each-evaluation).

## Tests fail after you replace Thread.sleep

By default an await fails if any thread throws an uncaught exception while it runs. `Thread.sleep(..)` never did that, so code that used to pass can start failing when you switch to Awaitility. Usually that's a real error that was hidden before. If it's expected, see [Uncaught exceptions from other threads](/docs/usage/exceptions/#ignoring-uncaught-exceptions).

## Tests that run in parallel affect each other

Awaitility catches uncaught exceptions by replacing the JVM-wide default handler while an await runs. When tests run in parallel, an exception from one test's thread can then fail another test's await. Turn it off for all awaits with `Awaitility.doNotCatchUncaughtExceptionsByDefault()`, see [How uncaught exceptions are caught, and parallel tests](/docs/usage/exceptions/#how-uncaught-exceptions-are-caught-and-parallel-tests).

## A changed default leaks into other tests

`Awaitility.setDefaultTimeout(..)` and the other `Awaitility.set..` methods change a static setting that stays for the rest of the JVM. If one test changes a default, call `Awaitility.reset()` afterwards, for example in an `@AfterEach` method, or save and restore the old value, see [Defaults](/docs/usage/defaults/#reading-the-default-values).

## An await in a static initializer times out

An await inside a `static { }` block, or an `init` block in a Kotlin `object`, can wait for its own class to finish initializing, which never happens. See [Awaiting in a static initializer](/docs/usage/threads/#awaiting-in-a-static-initializer).
