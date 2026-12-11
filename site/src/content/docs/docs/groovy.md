---
title: "Groovy"
description: "Use closures as conditions in Groovy."
---

Awaitility has a Groovy API that allows you to write 

```groovy
await().until { numberOfReceivedMessages() > 3 }
```

All you have to do is to depend on the [awaitility-groovy](/docs/getting-started/#groovy-dsl) module for this to work (if you're using Groovy 2.2 and above).

## Prior to 2.0.0 (using Groovy 2.3 and above)

Implement the `AwaitilityTrait` that is provided in the awaitility-groovy module. Example:

```groovy
class AwaitilityTraitTest implements AwaitilityTrait {

  @Test
  def void groovyClosureSupport()  {
    ... 

    await().until { numberOfReceivedMessages() > 3 }
  }
}
```

## Groovy 2.2 and below

Extend or mixin the `AwaitilitySupport` class that is provided in the awaitility-groovy module. Example:

```groovy
@Mixin(AwaitilitySupport)
class AwaitilitySupportTest {

  @Test
  def void groovyClosureSupport()  {
    ... 

    await().until { numberOfReceivedMessages() > 3 }
  }
}
```

## Use the following Maven dependency

```xml
<dependency>
    <groupId>org.awaitility</groupId>
    <artifactId>awaitility-groovy</artifactId>
    <version>${awaitility.version}</version>
</dependency>
```

## Example

1. <a href="https://github.com/awaitility/awaitility/blob/master/awaitility-groovy/src/test/groovy/org/awaitility/groovy/AwaitilityTraitTest.groovy">Groovy Trait Example</a>
2. <a href="https://github.com/awaitility/awaitility/blob/master/awaitility-groovy/src/test/groovy/org/awaitility/groovy/AwaitilitySupportTest.groovy">Groovy Mixin Example</a>
