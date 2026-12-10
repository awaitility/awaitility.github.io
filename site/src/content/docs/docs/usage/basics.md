---
title: "Basics"
description: "Static imports and the first awaits: lambdas, method references, reusable conditions, fields and atomics."
---

## Static imports

In order to use Awaitility effectively it's recommended to statically import the following methods from the Awaitility framework:

  * `org.awaitility.Awaitility.*`

It may also be useful to import these methods:

  * `java.time.Duration.*`
  * `java.util.concurrent.TimeUnit.*`
  * `org.hamcrest.Matchers.*`
  * `org.junit.Assert.*`

<a id="example-1---simple"></a>

## Simple

Let's assume that we send a "add user" message to our asynchronous system like this:

```java
publish(new AddUserMessage("Awaitility Rocks"));
```

In your test case Awaitility can help you to easily verify that the database has been updated. In its simplest form it may look something like this:

```java
await().until(() -> userRepository.size() == 1);
```

By default Awaitility will wait for 10 seconds and if the size of the user repository is not equal to 1 during this time it'll throw a [ConditionTimeoutException](http://static.javadoc.io/org.awaitility/awaitility/%AWAITILITY_VERSION%/org/awaitility/core/ConditionTimeoutException.html) failing the test. If you want a different timeout you can define it like this:

```java
await().atMost(5, SECONDS).until(() -> userRepository.size() == 1);
```

If you'd rather check it with an assertion, for example from AssertJ, use `untilAsserted`. Awaitility retries until the assertion passes:

```java
await().atMost(5, SECONDS).untilAsserted(() -> assertThat(userRepository.size()).isEqualTo(1));
```

See [Assertions](/docs/usage/assertions/) for more.

<a id="example-7---java-8"></a>

## Lambdas

You can use lambda expressions in your conditions:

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

You can also use a predicate:

```java
await().atMost(5, SECONDS).until(userRepository::size, size -> size == 1);
```

For examples refer to the <a href="http://www.jayway.com/2014/04/23/java-8-and-assertj-support-in-awaitility-1-6-0/">Jayway team blog</a>.

<a id="example-2---better-reuse"></a>

## Reusing Conditions

When the same condition shows up in many tests, you can give it a name by putting it in a method of its own:

```java
await().until(newUserIsAdded());
```

`newUserIsAdded` is a method that you implement yourself in your test case. It specifies the condition that must be fulfilled in order for Awaitility to stop waiting.

```java
private Callable<Boolean> newUserIsAdded() {
	return () -> userRepository.size() == 1; // The condition that must be fulfilled
}
```

It works with a timeout too:

```java
await().atMost(5, SECONDS).until(newUserIsAdded());
```

Awaitility also supports splitting up the condition into a supplying and a matching part for better reuse. The example above can also be written as:

```java
await().until( userRepositorySize(), equalTo(1) );
```

The `userRepositorySize` method is now a `Callable` of type `Integer`:

```java
private Callable<Integer> userRepositorySize() {
      return () -> userRepository.size(); // The suppling part of the condition
}
```

`equalTo` is a standard <a href="http://code.google.com/p/hamcrest/">Hamcrest</a> matcher specifying the matching part of the condition for Awaitility.

Now we could reuse the `userRepositorySize` in a different test. E.g. let's say we have a test that adds three users at the same time:

```java
publish(new AddUserMessage("User 1"), new AddUserMessage("User 2"), new AddUserMessage("User 3"));
```

We now reuse the `userRepositorySize` "condition supplier" and simply update the Hamcrest matcher:

```java
await().until( userRepositorySize(), equalTo(3) );
```

In simple cases like this you could of course also make use of Java method references:

```java
await().until(userRepository::size, equalTo(3) );
```

<a id="example-4---fields"></a>

## Fields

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

<a id="example-5---atomic"></a>

## Atomic, Adders and Accumulators

If you're using [Atomic](http://download.oracle.com/javase/1,5.0/docs/api/java/util/concurrent/atomic/package-summary.html) structures Awaitility provides a simple way to wait until they match a specific value:

```java
AtomicInteger atomic = new AtomicInteger(0);
// Do some async stuff that eventually updates the atomic integer
await().untilAtomic(atomic, equalTo(1));
```

or if you prefer AssertJ:

```java
AtomicInteger atomic = new AtomicInteger(0);
// Do some async stuff that eventually updates the atomic integer
await().untilAtomic(atomic, value -> assertThat(value).isEqualTo(1));
```

Waiting for an AtomicBoolean is even simpler:

```java
AtomicBoolean atomic = new AtomicBoolean(false);
// Do some async stuff that eventually updates the atomic boolean
await().untilTrue(atomic);
```

`untilFalse` waits for it to become false:

```java
AtomicBoolean busy = new AtomicBoolean(true);
// Do some async stuff that eventually sets busy to false
await().untilFalse(busy);
```

If you're using Adders, such as [LongAdder](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/atomic/LongAdder.html), Awaitility allows you to simply wait for it to reach a certain value:

```java
await().untilAdder(myLongAdder, equalTo(5L))
```

or if you prefer AssertJ:

```java
await().untilAdder(myLongAdder, value -> assertThat(value).isEqualTo(5L));
```

Likewise, if using Accumulators such as [LongAccumulator](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/atomic/LongAccumulator.html), you can do:

```java
await().untilAccumulator(myLongAccumulator, equalTo(5L))
``` 

or if you prefer AssertJ:

```java
await().untilAccumulator(myLongAccumulator, value -> assertThat(value).isEqualTo(5L));
```
