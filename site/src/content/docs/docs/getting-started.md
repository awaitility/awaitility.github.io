---
title: "Getting started"
description: "Add Awaitility to your build."
---

## Java DSL

Maven:

```xml
<dependency>
      <groupId>org.awaitility</groupId>
      <artifactId>awaitility</artifactId>
      <version>%AWAITILITY_VERSION%</version>
      <scope>test</scope>
</dependency>
```

Gradle:

```groovy
testImplementation 'org.awaitility:awaitility:%AWAITILITY_VERSION%'
```

Note that Android developers may wish to replace `testImplementation` with `androidTestImplementation`. 
Instrumented Android tests need API level 26 or higher, see [Android](/docs/usage/android/).

## Kotlin DSL

The [Kotlin DSL](/docs/kotlin/) adds some useful extension functions (it's not required to use Awaitility from Kotlin).

Maven:

```xml
<dependency>
      <groupId>org.awaitility</groupId>
      <artifactId>awaitility-kotlin</artifactId>
      <version>%AWAITILITY_VERSION%</version>
      <scope>test</scope>
</dependency>
```

Gradle:

```groovy
testImplementation 'org.awaitility:awaitility-kotlin:%AWAITILITY_VERSION%'
```

## Scala DSL

Maven:

```xml
<dependency>
      <groupId>org.awaitility</groupId>
      <artifactId>awaitility-scala</artifactId>
      <version>%AWAITILITY_VERSION%</version>
      <scope>test</scope>
</dependency>
```

SBT:

```scala
val awaitility-scala = "org.awaitility" % "awaitility-scala" % "%AWAITILITY_VERSION%"
```

Gradle:

```groovy
testImplementation 'org.awaitility:awaitility-scala:%AWAITILITY_VERSION%'
```

## Groovy DSL

Maven:

```xml
<dependency>
      <groupId>org.awaitility</groupId>
      <artifactId>awaitility-groovy</artifactId>
      <version>%AWAITILITY_VERSION%</version>
      <scope>test</scope>
</dependency>
```

Grapes:

```groovy
@Grapes(
    @Grab(group='org.awaitility', module='awaitility-groovy', version='%AWAITILITY_VERSION%')
) 
```

Gradle:

```groovy
testImplementation 'org.awaitility:awaitility-groovy:%AWAITILITY_VERSION%'
```

## Clojure

There's a community-maintained Clojure wrapper, [awaitility-clj](https://github.com/jordanrobinson/awaitility-clj) (on [Clojars](https://clojars.org/uk.co.jordanrobinson/awaitility-clj)). It's a separate project, so see its README for how to use it.

## Java modules

Since 4.4.0 the jars have fixed module names, so you can use them on the module path: `org.awaitility`, `org.awaitility.kotlin`, `org.awaitility.scala` and `org.awaitility.groovy`. If your tests are a named module, require the one you use:

```java
module com.example.tests {
    requires org.awaitility;
}
```

Before 4.4.0 the names came from the jar file names (`awaitility`, `awaitility.kotlin` and so on), so change your `requires` when you upgrade.

## Non-Maven / Gradle users

<a id="downloads"></a>

Download the Awaitility jar from [Maven Central](https://repo1.maven.org/maven2/org/awaitility/awaitility/%AWAITILITY_VERSION%/) and put it in your class-path. You may also need to download [Hamcrest 2.1](https://repo1.maven.org/maven2/org/hamcrest/hamcrest/2.1/hamcrest-2.1.jar) and put it in your classpath as well. Scala users must also download [awaitility-scala](https://repo1.maven.org/maven2/org/awaitility/awaitility-scala/%AWAITILITY_VERSION%/) and Groovy users must download [awaitility-groovy](https://repo1.maven.org/maven2/org/awaitility/awaitility-groovy/%AWAITILITY_VERSION%/). Kotlin users may download [awaitility-kotlin](https://repo1.maven.org/maven2/org/awaitility/awaitility-kotlin/%AWAITILITY_VERSION%/) for additional extension functions. Older versions are on [Maven Central](https://central.sonatype.com/artifact/org.awaitility/awaitility/versions) too.

## Documentation

When you've successfully downloaded and configured Awaitility in your classpath please refer to the [usage guide](/docs/usage/) for examples.
