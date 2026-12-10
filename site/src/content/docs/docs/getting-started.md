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

## Non-Maven / Gradle users

[Download](/docs/getting-started/#downloads) <a href="http://dl.bintray.com/johanhaleby/generic/awaitility-%AWAITILITY_VERSION%.zip">Awaitility</a> and put it in your class-path. You may also need to download the <a href="https://search.maven.org/remotecontent?filepath=org/hamcrest/hamcrest/2.1/hamcrest-2.1.jar">Hamcrest 2.1</a> and put it in your classpath as well. Scala users must also download <a href="http://dl.bintray.com/johanhaleby/generic/awaitility-scala-%AWAITILITY_VERSION%.zip">awaitility-scala</a> and Groovy users must download <a href="http://dl.bintray.com/johanhaleby/generic/awaitility-groovy-%AWAITILITY_VERSION%.zip">awaitility-groovy</a>. Kotlin users may download <a href="http://dl.bintray.com/johanhaleby/generic/awaitility-kotlin-%AWAITILITY_VERSION%.zip">awaitility-kotlin</a> for additional extension functions.

## Documentation

When you've successfully downloaded and configured Awaitility in your classpath please refer to the [usage guide](/docs/usage/) for examples.
