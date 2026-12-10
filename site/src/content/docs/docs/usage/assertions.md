---
title: "Assertions"
description: "Wait until an AssertJ, Fest Assert or Hamcrest assertion passes."
---

You can use <a href="http://joel-costigliola.github.io/assertj/">AssertJ</a> or <a href="https://code.google.com/p/fest/">Fest Assert</a> as an alternative to Hamcrest (it's actually possible to use any third party library that throws exception on error). 

```java
await().atMost(5, SECONDS).untilAsserted(() -> assertThat(fakeRepository.getValue()).isEqualTo(1));
```

As of Awaitility 4.3.0 you can also do:

```java
await().atMost(5, SECONDS).untilAsserted(fakeRepository::getValue, value -> assertThat(value).isEqualTo(1));
```
