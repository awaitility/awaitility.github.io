---
title: "Legacy usage guide"
description: "The usage guide for Awaitility 1.x to 3.x."
---

**NOTE: This is the documentation for Awaitility 1.x to 3.x and it does not reflect the latest changes to Awaitility. To find the latest documentation see [here](/docs/usage/).** 

**If you're still using a Java version that is less than 8 then you need to use Awaitility 3.x and this is the documentation to use.**

For Scala documentation click [here](/docs/scala/).<br>
For Groovy documentation click [here](/docs/groovy/).<br>
For Kotlin documentation click [here](/docs/kotlin/).<br>

## Static imports

In order to use Awaitility effectively it's recommended to statically import the following methods from the Awaitility framework:

  * `org.awaitility.Awaitility.*`

It may also be useful to import these methods:

  * `org.awaitility.Duration.*`
  * `java.util.concurrent.TimeUnit.*`
  * `org.hamcrest.Matchers.*`
  * `org.junit.Assert.*`

## Usage examples

### Example 1 - Simple

Let's assume that we send a "add user" message to our asynchronous system like this:

```java
publish(new AddUserMessage("Awaitility Rocks"));
```

In your test case Awaitility can help you to easily verify that the database has been updated. In its simplest form it may look something like this:

```java
await().until(newUserIsAdded());
```

`newUserIsAdded` is a method that you implement yourself in your test case. It specifies the condition that must be fulfilled in order for Awaitility to stop waiting.

```java
private Callable<Boolean> newUserIsAdded() {
      return new Callable<Boolean>() {
            public Boolean call() throws Exception {
                  return userRepository.size() == 1; // The condition that must be fulfilled
            }
      };
}
```

By default Awaitility will wait for 10 seconds and if the size of the user respository is not equal to 1 during this time it'll throw a [ConditionTimeoutException](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/core/ConditionTimeoutException.html) failing the test. If you want a different timeout you can define it like this:

```java
await().atMost(5, SECONDS).until(newUserWasAdded());
```

### Example 2 - Better reuse

Awaitility also supports splitting up the condition into a supplying and a matching part for better reuse. The example above can also be written as:

```java
await().until( userRepositorySize(), equalTo(1) );
```

The `userRepositorySize` method is now a `Callable` of type `Integer`:

```java
private Callable<Integer> userRepositorySize() {
      return new Callable<Integer>() {
            public Integer call() throws Exception {
                  return userRepository.size(); // The condition supplier part
            }
      };
}
```

`equalTo` is a standard <a href="http://code.google.com/p/hamcrest/">Hamcrest</a> matcher specifiying the matching part of the condition for Awaitility.

Now we could reuse the `userRepositorySize` in a different test. E.g. let's say we have a test that adds three users at the same time:

```java
publish(new AddUserMessage("User 1"), new AddUserMessage("User 2"), new AddUserMessage("User 3"));
```

We now reuse the `userRepositorySize` supplier and simply update the Hamcrest matcher:

```java
await().until( userRepositorySize(), equalTo(3) );
```

### Example 3 - Proxy based conditions

It's also possible to achieve the same result by building up the supplier part using a proxy:

```java
await().untilCall( to(userRepository).size(), equalTo(3) );
```

`to` is method in `org.awaitility.proxy.AwaitilityClassProxy` which you can use to define the suppling part inline in the await statement. Thus you don't need to create a `Callable` yourself since it's done for you. Which option you like best depends on the use case and readability.

**Important:** As of version 3.0.0 proxy conditions are not a part of Awaitility core so in order to use this functionality you have to depend in this additional library:

```xml
<dependency>
  <groupId>org.awaitility</groupId>
  <artifactId>awaitility-proxy</artifactId>
  <version>3.1.6</version>
  <scope>test</scope>
</dependency>
```

### Example 4 - Fields

You can also build the suppling part by referring to a field. E.g:

```java
await().until( fieldIn(object).ofType(int.class), equalTo(2) );
```

or:

```java
await().until( fieldIn(object).ofType(int.class).andWithName("fieldName"), equalTo(2) );
```

or:

```java
await().until( fieldIn(object).ofType(int.class).andAnnotatedWith(MyAnnotation.class), equalTo(2) );
```

### Example 5 - Atomic

If you're using [Atomic](http://download.oracle.com/javase/1,5.0/docs/api/java/util/concurrent/atomic/package-summary.html) structures Awaitility provides a simple way to wait until they match a specific value:

```java
AtomicInteger atomic = new AtomicInteger(0);
// Do some async stuff that eventually updates the atomic integer
await().untilAtomic(atomic, equalTo(1));
```

Waiting for an AtomicBoolean is even simpler:

```java
AtomicBoolean atomic = new AtomicBoolean(false);
// Do some async stuff that eventually updates the atomic boolean
await().untilTrue(atomic);
```

### Example 6 - Advanced

Use a poll interval of 100 milliseconds with an initial delay of 20 milliseconds until customer status is equal to "REGISTERED". This example also uses a named await by specifying an alias ("customer registration"). This makes it easy to find out which await statement that failed if you have multiple awaits in the same test.

```java
with().pollInterval(ONE_HUNDERED_MILLISECONDS).and().with().pollDelay(20, MILLISECONDS).await("customer registration").until(
            customerStatus(), equalTo(REGISTERED));
```

As of 3.1.2 you can also specify an alias like this:

```java
await().with().alias("my alias"). ..
```

To use a non-fixed poll interval refer to the [poll interval](/docs/legacy/usage/#polling) documentation.

### Example 7 - Java 8

If you're using Java 8 you can also use lambda expressions in your conditions:

```java
await().atMost(5, SECONDS).until(() -> userRepository.size() == 1);
```

Or method references:

```java
await().atMost(5, SECONDS).until(userRepository::isNotEmpty);
```

Or a combination of method references and Hamcrest matchers:

```java
await().atMost(5, SECONDS).until(userRepository::size, is(1));
```

As of version 3.1.1 you can also use a predicate:

```java
await().atMost(5, SECONDS).until(userRepository::size, size -> size == 1);
```

For examples refer to the <a href="http://www.jayway.com/2014/04/23/java-8-and-assertj-support-in-awaitility-1-6-0/">Jayway team blog</a>. 

### Example 8 - Using AssertJ or Fest Assert

Starting from version 1.6.0 you can use <a href="http://joel-costigliola.github.io/assertj/">AssertJ</a> or <a href="https://code.google.com/p/fest/">Fest Assert</a> as an alternative to Hamcrest (it's actually possible to use any third party library that throws exception on error). 

##### Version 3.x and above

```java
await().atMost(5, SECONDS).untilAsserted(() -> assertThat(fakeRepository.getValue()).isEqualTo(1));
```

##### Version 2.x and below

```java
await().atMost(5, SECONDS).until(() -> assertThat(fakeRepository.getValue()).isEqualTo(1));
```

### Example 9 - Ignoring Exceptions

As of Awaitility 1.6.5 you can choose to ignore exceptions while evaluating a condition. This is useful if you're waiting for something that throws exceptions as an intermediate state before the final state is reached. As an example take Spring's [SocketUtils](http://docs.spring.io/spring/docs/current/javadoc-api/org/springframework/util/SocketUtils.html) class that allows you to find an TCP port in a given range. It will throw an exception if no port is available in the given range. So let's say we know that some ports in a given range are not available but we want to wait for them to be so. This is an example where we may choose to ignore any exception thrown by `SocketUtils`. For example:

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

As of version 3.0.0 you can also ignore instances of `Throwable`.

### Example 10 - Checked exceptions in Runnable lambda expressions

A `Runnable` interface in Java doesn't allow you to throw checked exceptions. So if you have a method like this:

```java
public void waitUntilCompleted() throws Exception { ... }
```

that may throw an exception, you also have to catch this exception when using lambda expressions:

```java
await().untilAsserted(() -> {
   try {
      waitUntilCompleted();
   } catch(Exception e) {
     // Handle exception
   }
});
```

This is very verbose so Awaitility has a way of improving this.

##### Version 3.x and above

In Awaitility 3.x the `until` method was renamed to `untilAsserted` and takes an instance of [ThrowingRunnable](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/core/ThrowingRunnable.html) instead of `java.lang.Runnable` which takes care of this automatically.

##### Version 2.x and below

Awaitility 1.7.0 introduces a helper method called `matches` that can be statically imported from the `org.awaitility.Awaitility` class. Wrapping the lambda expression in this function allows you to do:

```java
await().until(matches(() -> waitUntilCompleted()));
```

which significantly reduces the boiler-plate code and improves readability.

### Example 11 - At Least

As of version 2.0.0 you can instruct Awaitility wait *at least* a certain amount of time. For example:

```java
await().atLeast(1, SECONDS).and().atMost(2, SECONDS).until(value(), equalTo(1));
```

In case the condition is fulfilled before the duration specified by `atLeast` an exception is thrown indicating that the condition shouldn't be completed earlier than the specified duration.

#### Example 12 - Ignoring uncaught exceptions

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

## Thread Handling

Awaitility 3.0.0 introduced a more fine-grained way for configuring how Awaitility uses threads. This is done by suppling a Thread (supplier) or `ExecutorService` that will be used when Awaility polls the condition. Note that this is an advanced feature and should be used sparingly. For example:

```java
given().pollThread(Thread::new).await().atMost(1000, MILLISECONDS).until(..);
```

another way is to specify an `ExecutorService`:

```java
ExecutorSerivce es = ...
given().pollExecutorService(es).await().atMost(1000, MILLISECONDS).until(..);
```

This is useful for example if you need to wait for conditions that poll a [ThreadLocal](https://docs.oracle.com/javase/7/docs/api/java/lang/ThreadLocal.html) variable. 

In some situations it's important to be able to instruct Awaitility to use the same thread as the test case that starts Awaitility. For this reason Awaitility 3.0.0 introduced the [pollInSameThread](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/core/ConditionFactory.html#pollInSameThread--) method:

```java
with().pollInSameThread().await().atMost(1000, MILLISECONDS).until(...);
```

This is an advanced feature and you should be careful when combining "pollInSameThread" with conditions that wait forever (or a long time) since Awaitility cannot interrupt the thread when it's using the same thread as the test.

## Exception handling

By default Awaitility catches uncaught throwables in all threads and propagates them to the awaiting thread. This means that your test-case will indicate failure even if it's not the test-thread that threw the uncaught exception.

You can choose to ignore certain exceptions or throwables, see [here](/docs/legacy/usage/#example-9---ignoring-exceptions).

If you don't need to catch exceptions in all threads you can use [dontCatchUncaughtExceptions](/docs/legacy/usage/#example-12---ignoring-uncaught-exceptions).

## Deadlock detection

Awaitility 1.6.2 automatically detect deadlocks and associates the cause of the [ConditionTimeoutException](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/core/ConditionTimeoutException.html) with a [DeadlockException]( http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/core/DeadlockException.html). The `DeadlockException` contains information on what threads are causing the deadlock.

## Defaults

If you don't specify any timeout Awaitility will wait for 10 seconds and then throw a [ConditionTimeoutException](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/core/ConditionTimeoutException.html) if the condition has not been fulfilled. The default poll interval and poll delay is 100 milliseconds. You can also specify the default values yourself using:

```java
  Awaitility.setDefaultTimeout(..)
  Awaitility.setDefaultPollInterval(..)
  Awaitility.setDefaultPollDelay(..)
```

You can also reset back to the default values using `Awaitility.reset()`.

## Polling 

Awaitility 1.7.0 introduced non-fixed poll intervals complementary to the fixed poll interval available in the previous version. 

Note that since Awaitility uses polling to verify that a condition matches it's not recommended to use it for precise performance testing. In these cases it's better to use an AOP framework such as AspectJ's compile-time weaving.

Also note that [Duration.ZERO](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/Duration.html#ZERO) is used as start value for all non-fixed poll intervals. For fixed poll intervals the poll delay is equal to the duration of the `FixedPollInterval` for backward compatibility reasons.

Have a look at [this blog](http://code.haleby.se/2015/11/27/non-fixed-poll-intervals-in-awaitility/) for additional details.

### Fixed Poll Interval

This is the default poll interval mechanism of Awaitilty. When using the DSL in the normal way such as:

```java
with().pollDelay(100, MILLISECONDS).and().pollInterval(200, MILLISECONDS).await().until(<condition>);
```

Awaitility will use a [FixedPollInterval](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/pollinterval/FixedPollInterval.html). This means that Awaitility will check if the specified condition is fulfilled for the first time after a "poll delay" (the initial delay before the polling begins, 100ms in the example above). Unless explicitly specified, Awaitility will use the same poll delay as poll interval (note that this is only true of fixed poll intervals like in the example above). This means that it checks the condition periodically first after the given poll delay, and subsequently with the given poll interval; that is conditions are checked after pollDelay then pollDelay+pollInterval, then pollDelay + (2 * pollInterval), and so on. If you change the poll interval the poll delay will also change to match the specified poll interval _unless_ you've specified a poll delay explicitly.

### Fibonacci Poll Interval

The [FibonacciPollInterval](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/pollinterval/FibonacciPollInterval.html) generates a non-linear poll interval based on the fibonacci sequence. Usage example:

```java
with().pollInterval(fibonacci()).await().until(..);
```

where `fibonacci` is statically imported from `org.awaitility.pollinterval.FibonacciPollInterval`. This will generate a poll interval of `1, 1, 2, 3, 5, 8, 13, ..` milliseconds. You can configure the time unit to use, for example seconds instead of milliseconds:

```java
with().pollInterval(fibonacci(TimeUnit.SECONDS)).await().until(..);
```

Or a bit more english-like:

```java
with().pollInterval(fibonacci().with().timeUnit(SECONDS).and().offset(5)).await().until(..);
```

Offset means that the fibonacci sequence is started from this offset (by default the offset is 0). The offset can also be negative (-1) to start with 0 (`fib(0)` = 0).

### Iterative Poll Interval

 A poll interval that is generated by a function and a start duration. The function is free to do anything with the duration.
For example:

```java
await().with().pollInterval(iterative(duration -> duration.multiply(2)), Duration.FIVE_HUNDRED_MILLISECONDS).until(..);
```

or a bit more english-like:

```java
await().with().pollInterval(iterative(duration -> duration.multiply(2)).with().startDuration(FIVE_HUNDRED_MILLISECONDS)).until(..);
```

This generates a poll interval sequence that looks like this (ms): `500, 1000, 2000, 4000, 8000, 16000, ...`

Note that if you specify a poll delay this delay will take place <i>before</i> the first poll interval is generated by this poll interval. See [javadoc](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/pollinterval/IterativePollInterval.html) for more info. 

### Custom Poll Interval

It's possible to roll your own poll interval by implementing the [PollInterval](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/pollinterval/PollInterval.html) interface. This is a functional interface so in Java 8 you can just do like this:

```java
await().with().pollInterval((__, previous) -> previous.multiply(2).plus(1)).until(..);
```

In this example we create a `PollInterval` that is implemented as a (bi-) function that takes the previous poll interval duration and multiplies it by 2 and adds 1. `__` just signals that we don't care about the poll count that is also provided by the [PollInterval](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/pollinterval/PollInterval.html) interface. Poll count is required when creating poll intervals that are not (only) interested in the previous duration but rather generates its duration based on the number of times it has been called. For example the [FibonacciPollInterval](http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/pollinterval/FibonacciPollInterval.html) uses only the poll count:

```java
await().with().pollInterval((pollCount, __) -> new Duration(fib(pollCount), MILLISECONDS)).until(..);
```

I most cases it shouldn't be necessary to implement a poll interval from scratch. Supply a function to the [IterativePollInterval](/docs/legacy/usage/#iterative-poll-interval) instead. 

## Condition Evaluation Listener

Awaitility 1.6.1 introduced the concept of <a href="http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/core/ConditionEvaluationListener.html">Condition Evaluation Listener</a>. This can be used to get information each time a condition has been evaluated by Awaitility. You can for example use this to get the intermediate values of a condition before it is fulfilled. It can also be used for logging purposes. For example:

```java
with().
         conditionEvaluationListener(condition -> System.out.printf("%s (elapsed time %dms, remaining time %dms)\n", condition.getDescription(), condition.getElapsedTimeInMS(), condition.getRemainingTimeInMS())).
         await().atMost(Duration.TEN_SECONDS).until(new CountDown(5), is(equalTo(0)));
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

There's a built-in `ConditionEvaluationListener` for logging called <a href="http://static.javadoc.io/org.awaitility/awaitility/3.1.6/org/awaitility/core/ConditionEvaluationLogger.html">ConditionEvaluationLogger</a> that you can use like this:

```java
with().conditionEvaluationListener(new ConditionEvaluationLogger()).await(). ...
```

Note that Awaitility 1.6.1 only support Hamcrest-based conditions but in 1.6.2 and above all condition types work.

## Duration

Awaitility provides a [Duration](http://static.javadoc.io/org.awaitility/awaitility/1.6.5/org/awaitility/Duration.html) class that contains some predefined duration values such as `ONE_HUNDRED_MILLISECONDS`, `FIVE_SECONDS` and `ONE_MINUTE`. You can also perform some basic math operations on a `Duration` instance. For example:

```java
new Duration(5, SECONDS).plus(17, MILLISECONDS);
```

which will return a new Duration of 5017 milliseconds. Note that Durations are immutable so calling `plus` will return a new instance. This is mainly useful when working with non-fixed [poll intervals](/docs/legacy/usage/#polling).

## Important

Awaitility does nothing to ensure thread safety or thread synchronization! This is your responsibility! Make sure your code is correctly synchronized or that you are using thread safe data structures such as volatile fields or classes such as AtomicInteger and ConcurrentHashMap. 

## Links and code examples

  1. [Awaitility test case](https://github.com/awaitility/awaitility/blob/master/awaitility/src/test/java/org/awaitility/AwaitilityTest.java)
  1. [Awaitility test case Java 8](https://github.com/awaitility/awaitility/blob/master/awaitility-java8-test/src/test/java/org/awaitility/AwaitilityJava8Test.java)
  2. [Field supplier test case](https://github.com/awaitility/awaitility/blob/master/awaitility/src/test/java/org/awaitility/UsingFieldSupplierTest.java)
  3. [Atomic test case](https://github.com/awaitility/awaitility/blob/master/awaitility/src/test/java/org/awaitility/UsingAtomicTest.java)
  4. [Presentation](http://awaitility.googlecode.com/files/awaitility-khelg-2011.pdf) from [Jayway](http://www.jayway.com)'s KHelg 2011
