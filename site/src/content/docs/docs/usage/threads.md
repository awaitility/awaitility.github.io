---
title: "Threads"
description: "Which thread polls, deadlock detection, and thread safety."
---

## Thread Handling

Awaitility allows for fine-grained thread configuration. This is done by suppling a Thread (supplier) or `ExecutorService` that will be used when Awaility polls the condition. Note that this is an advanced feature and should be used sparingly. For example:

```java
given().pollThread(Thread::new).await().atMost(1000, MILLISECONDS).until(..);
```

another way is to specify an `ExecutorService`:

```java
ExecutorSerivce es = ...
given().pollExecutorService(es).await().atMost(1000, MILLISECONDS).until(..);
```

This is useful for example if you need to wait for conditions that poll a [ThreadLocal](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ThreadLocal.html) variable. 

In some situations it's important to be able to instruct Awaitility to use the same thread as the test case that starts Awaitility. For this reason there is a [pollInSameThread](https://static.javadoc.io/org.awaitility/awaitility/%AWAITILITY_VERSION%/org/awaitility/core/ConditionFactory.html#pollInSameThread--) method:

```java
with().pollInSameThread().await().atMost(1000, MILLISECONDS).until(...);
```

This is an advanced feature and you should be careful when combining "pollInSameThread" with conditions that wait forever (or a long time) since Awaitility cannot interrupt the thread when it's using the same thread as the test.

All three can also be set for every await, with `Awaitility.pollInSameThread()`, `Awaitility.pollThread(..)` and `Awaitility.pollExecutorService(..)`. Awaitility never shuts down an executor service that you give it, so do that yourself when your tests are done.

## Deadlock detection

Awaitility automatically detects deadlocks and associates the cause of the [ConditionTimeoutException](https://static.javadoc.io/org.awaitility/awaitility/%AWAITILITY_VERSION%/org/awaitility/core/ConditionTimeoutException.html) with a [DeadlockException]( https://static.javadoc.io/org.awaitility/awaitility/%AWAITILITY_VERSION%/org/awaitility/core/DeadlockException.html). The `DeadlockException` contains information on what threads are causing the deadlock.

### Awaiting in a static initializer

There is one kind of deadlock that Awaitility cannot detect: an await inside a class initializer whose condition needs that same class. This happens with a `static { }` block in Java, or an `init` block in a Kotlin `object` or companion object, for example:

```java
class TestServer {
    static {
        startServer();
        await().atMost(10, SECONDS).until(() -> isServerUp());
    }
}
```

While the initializer runs, the JVM holds the initialization lock of `TestServer`. Awaitility evaluates the condition in another thread. The lambda belongs to `TestServer`, so that thread waits until `TestServer` is initialized, which never happens, because the initializer waits for the condition. The JVM doesn't report this as a deadlock, so the await just times out with a `ConditionTimeoutException` (caused by a `TimeoutException`), and you usually see an `ExceptionInInitializerError`.

The best fix is to move the await out of the initializer. If you can't, use `pollInSameThread()` for that await. Then the condition runs in the initializing thread, which already holds the lock.

## Important

Awaitility does nothing to ensure thread safety or thread synchronization! This is your responsibility! Make sure your code is correctly synchronized or that you are using thread-safe data structures such as volatile fields or classes such as AtomicInteger and ConcurrentHashMap.
