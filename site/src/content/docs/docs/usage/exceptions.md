---
title: "Exceptions"
description: "Ignore exceptions while waiting, wait for one to be thrown, and catch uncaught exceptions."
---

<a id="example-9---ignoring-exceptions"></a>

## Ignoring Exceptions

It's sometimes useful to ignore certain types of exceptions during condition evaluation. For example if you're waiting for something that throws exceptions as an intermediate state before the final state is reached. As an example take Spring's [SocketUtils](http://docs.spring.io/spring/docs/current/javadoc-api/org/springframework/util/SocketUtils.html) class that allows you to find an TCP port in a given range. It will throw an exception if no port is available in the given range. So let's say we know that some ports in a given range are not available but we want to wait for them to be so. This is an example where we may choose to ignore any exception thrown by `SocketUtils`. For example:

```java
given().ignoreExceptions().await().until(() -> SocketUtils.findAvailableTcpPort(x,y));
```

This instruct Awaitility to ignore all caught exceptions during condition evaluation. Exceptions will be treated as evaluating to false. The test will not fail (unless it times out) upon an exception matching the supplied exception type. You can also ignore specific exceptions:

```java
given().ignoreException(IllegalStateException.class).await().until(() -> SocketUtils.findAvailableTcpPort(x,y));
```

or using a Hamcrest matcher:

```java
given().ignoreExceptionsMatching(instanceOf(RuntimeException.class)).await().until(() -> SocketUtils.findAvailableTcpPort(x,y));
```

or a predicate (Java 8):

```java
given().ignoreExceptionsMatching(e -> e.getMessage().startsWith("Could not find an available")).await().until(something());
```

You can also ignore instances of `Throwable`.

### Exact type or subclasses

`ignoreException(..)` only ignores the exact type you give it, not its subclasses. So `ignoreException(RuntimeException.class)` still lets an `IllegalStateException` fail the test. To ignore a type and all of its subclasses, use `ignoreExceptionsInstanceOf(..)`:

```java
await().ignoreExceptionsInstanceOf(RuntimeException.class).until(() -> SocketUtils.findAvailableTcpPort(x,y));
```

### Ignore exceptions in every await

If most of your awaits should ignore the same exceptions, you can set it once, for example in a `@BeforeAll` method:

```java
Awaitility.ignoreExceptionsByDefault();                                         // all exceptions
Awaitility.ignoreExceptionByDefault(IllegalStateException.class);               // only this exact type
Awaitility.ignoreExceptionsByDefaultMatching(e -> e instanceof IOException);    // a predicate
Awaitility.ignoreExceptionsByDefaultMatching(instanceOf(IOException.class));    // or a Hamcrest matcher
```

Each call replaces the default set by the one before, so only the last one counts.

An await that says which exceptions to ignore uses its own setting instead of the default. It doesn't add to it. If the default ignores `IllegalStateException` and an await calls `ignoreException(IllegalArgumentException.class)`, an `IllegalStateException` fails that await. To make one await fail on any exception while the default ignores them, use `ignoreNoExceptions()`:

```java
await().ignoreNoExceptions().until(() -> SocketUtils.findAvailableTcpPort(x,y));
```

`Awaitility.reset()` goes back to ignoring nothing.

<a id="example-10---checked-exceptions-in-runnable-lambda-expressions"></a>

## Checked exceptions in Runnable lambda expressions

A `Runnable` interface in Java doesn't allow you to throw checked exceptions. So if you have a method like this:

```java
public void waitUntilCompleted() throws Exception { ... }
```

that may throw an exception, you are forced you catch the exception if `untilAsserted` took a `Runnable` as its parameter value:

```java
await().untilAsserted(() -> {
   try {
      waitUntilCompleted();
   } catch(Exception e) {
     // Handle exception
   }
});
```

Luckily Awaitility gets around this by introducing a [ThrowingRunnable](http://static.javadoc.io/org.awaitility/awaitility/%AWAITILITY_VERSION%/org/awaitility/core/ThrowingRunnable.html) interface that you pass to `untilAsserted` instead of a `Runnable`. So the code you need to write simply looks like this:

```java
await().untilAsserted(() -> waitUntilCompleted());
```

<a id="example-12---ignoring-uncaught-exceptions"></a>

## Ignoring uncaught exceptions

If you're migrating code from using `Thread.sleep(..)` to Awaitility beware that in some cases the Awaitility test cases might fail due to exceptions being thrown from other threads. This is because the Awaitility catches all uncaught exceptions by default. So if you previously used `Thread.sleep(..)` then chances are that you didn't catch exceptions from other threads. If you're happy with this behavior and don't want Awaitility to catch these exceptions you can disable this functionality by using `dontCatchUncaughtExceptions`:

```java
@Test
public void dontCatchUncaughtExample() {
    ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
    executor.setMaxPoolSize(1);
    executor.afterPropertiesSet();

    executor.execute(new ErrorTestTask());
    ListenableFuture<?> future = executor.submitListenable(new ErrorTestTask());

    Awaitility.await()
              .dontCatchUncaughtExceptions()
              .atMost(1, TimeUnit.SECONDS)
              .pollInterval(10, TimeUnit.MILLISECONDS)
              .until(future::isDone);
}

private static class ErrorTestTask implements Runnable {
    @Override
    public void run() {
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            e.printStackTrace();
        }
        throw new RuntimeException(Thread.currentThread().getName() + " -> Error");
    }
}
```

To stop catching uncaught exceptions in every await, call `Awaitility.doNotCatchUncaughtExceptionsByDefault()`. After that you can turn it back on for a single await with `catchUncaughtExceptions()`, or for all of them with `Awaitility.catchUncaughtExceptionsByDefault()`. Read [how uncaught exceptions are caught](#how-uncaught-exceptions-are-caught-and-parallel-tests) before you do that in tests that run in parallel.

## Wait until an exception is thrown

Sometimes the thing you wait for is a failure. A server that you shut down should start refusing connections. A cache entry should expire and make a lookup throw. Use `untilThrown` for this (since 4.4.0):

```java
IOException e = await().atMost(5, SECONDS).untilThrown(() -> client.fetch("/status"), IOException.class);
assertThat(e).hasMessageContaining("Connection refused");
```

Awaitility polls the code until it throws an `IOException` and then returns that exception, so you can make more assertions on it.

What happens on each poll:

* The code throws the expected exception, or a subclass of it. The wait is over and the exception is returned.
* The code returns normally. Awaitility polls again.
* The code throws some other exception. The wait fails right away with that exception, just like it does for `until(..)`. If you expect other exceptions while you wait, ignore them, for example with `ignoreException(IllegalStateException.class)` or `ignoreExceptions()`. Then Awaitility keeps polling.

The expected exception always ends the wait, even if you also ignore it with `ignoreExceptions()`.

The code can return a value (a `Callable`) or nothing (a `ThrowingRunnable`):

```java
IllegalStateException e = await().untilThrown(() -> connection.send(message), IllegalStateException.class);
```

`untilThrown` also accepts subclasses. If you wait for an `IOException`, a `FileNotFoundException` ends the wait too. Use `untilThrownExactly` if only the exact class should count:

```java
IOException e = await().untilThrownExactly(() -> client.fetch("/status"), IOException.class);
```

With `untilThrownExactly`, a subclass is treated like any other exception. It fails the wait unless you ignore it.

If the expected exception is not thrown in time you get a `ConditionTimeoutException`. The message says what was expected and what happened on the last poll, for example:

```
Condition with lambda expression in com.example.MyTest was expected to throw java.io.IOException but it returned 200 within 5 seconds.
```

If the last poll threw an ignored exception, the message says so, and that exception is the cause of the `ConditionTimeoutException`.

One thing to watch out for: a method reference to an overloaded method, like `queue::remove`, gives an "ambiguous" compile error, because it could be either a `Callable` or a `ThrowingRunnable`. Write a lambda instead:

```java
NoSuchElementException e = await().untilThrown(() -> queue.remove(), NoSuchElementException.class);
```

The Kotlin DSL has `untilThrown<T>` and `untilThrownExactly<T>`, see [Kotlin](/docs/kotlin/).

## Exception handling

By default Awaitility catches uncaught throwables in all threads and propagates them to the awaiting thread. This means that your test-case will indicate failure even if it's not the test-thread that threw the uncaught exception.

You can choose to ignore certain exceptions or throwables, see [here](/docs/usage/exceptions/#example-9---ignoring-exceptions).

If you don't need to catch exceptions in all threads you can use [dontCatchUncaughtExceptions](/docs/usage/exceptions/#example-12---ignoring-uncaught-exceptions).

### How uncaught exceptions are caught, and parallel tests

To catch exceptions from other threads, Awaitility replaces the JVM-wide default uncaught exception handler (`Thread.setDefaultUncaughtExceptionHandler`) while an await is running, and puts the original handler back when the await is done. This has two effects you should know about:

* **Any thread counts.** While an await runs, an uncaught exception from *any* thread in the JVM ends up in that await, also from threads that have nothing to do with your condition. Exceptions you ignore with `ignoreException(..)` and similar are still ignored. Other exceptions fail the await. If your test starts threads that are expected to fail, use `dontCatchUncaughtExceptions()` for that await.
* **Awaits running at the same time share one global handler.** If tests run in parallel in the same JVM (for example JUnit 5 parallel execution), several awaits replace and restore the same handler. An exception from one test's thread can then show up in another test's await, and the original handler may not be restored correctly.

If you run tests in parallel, turn this off for all awaits with `Awaitility.doNotCatchUncaughtExceptionsByDefault()` (for example in a setup method that runs before all tests), and catch failures from your own threads yourself, for example through the `Future` you get when you submit work to an executor. When no await catches uncaught exceptions, the global handler stays as it is. Turning it off for only some awaits is not enough when others still catch, since they all share the same global handler. Exceptions thrown by the condition itself are always reported, in either mode.
