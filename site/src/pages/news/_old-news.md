* 2024-08-07: Awaitility `4.2.2` is released with support for "ea" JVM versions. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2024-03-15: Awaitility `4.2.1` is released. It allows for easier use of logging and some bug fixes and improvements. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for 
* 2022-03-04: Awaitility `4.2.0` is released. It allows the use of assertion libraries such as Hamcrest or Assertj in [fail-fast conditions](/docs/usage/fail-fast/) as well as various improvements and bug fixes. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2021-10-25: Awaitility `4.1.1` is released. This release includes some bug fixes and small improvements. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2021-05-08: Awaitility `4.1.0` is released. This release includes [fail-fast conditions](/docs/usage/fail-fast/) as well as some bug fixes and dependency updates. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2020-05-19: Awaitility `4.0.3` is released. This release includes updates to [ConditionEvaluationLogger](/docs/usage/listeners/#condition-evaluation-listener) as well as several depdency updates.
If you're using the Groovy DSL beaware that Groovy has been upgraded from 2.x to 3.x. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2020-01-03: Awaitility `4.0.2` is released. This release includes support for asserting that a condition is [maintained for specific duration](/docs/usage/timeouts/#assert-that-a-value-is-maintained), improvments to [ConditionEvaluationListener](/docs/usage/listeners/#condition-evaluation-listener) as well as several bug fixes and other improvements. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2019-09-06: Awaitility `4.0.1` is released and it fixes a regression issue in which the condition evaluation duration could be evaluated to a negative number of nanoseconds on Windows. It also drops the dependency to [objenesis](http://objenesis.org/) since it's no longer used after moving to Java 8. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2019-08-30: Awaitility `4.0.0` is released! Java 8+ is now required which allows for both dependency and API updates. See [release notes](/release-notes/4-0/) and [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2019-07-15: Awaitility `4.0.0-rc1` is released. This release requires Java 8 or above. Please try it out and provide feedback. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details and upgrade instructions.
* 2019-01-25: Awaitility `3.1.6` is released with upgrades to the Kotlin DSL. It bumps the Kotlin dependency to 1.3.11 and enables the `has` function to be used by non-null data types. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2018-12-06: Awaitility `3.1.5` is released with two new Kotlin extension functions: [untilNull](/docs/kotlin/#untilnulluntilnotnull) and [has](/docs/kotlin/#untilcallto). See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2018-12-05: Awaitility `3.1.4` is released with a new Kotlin extension function: `untilNotNull`. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2018-11-16: Awaitility `3.1.3` is released with improvements and changes. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2018-07-24: Awaitility `3.1.2` is released with a new `alias` method and many more [Kotlin](/docs/kotlin/) extension functions. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2018-06-29: Awaitility `3.1.1` is released with bug fixes, improvements and a [Kotlin](/docs/kotlin/) extension. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2018-03-02: Awaitility `3.1.0` is released with several improvements and changes. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2017-04-28: Awaitility `3.0.0` is released with lots of improvements and changes to 2.0.0. See [release notes](/release-notes/3-0/) and [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2017-04-07: Awaitility `3.0.0-rc3` is released. It allows you to specify poll thread(s) and changed the behavior of `untilAsserted` so that lambda expressions are allowed to throw checked exceptions. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2017-03-31: Awaitility `3.0.0-rc2` is released. It fixes some bugs that were found in the previous release candidate and it includes the ability to specify the poll executor service and uses one less thread by default. See [changelog](https://raw.githubusercontent.com/awaitility/awaitility/master/changelog.txt) for details.
* 2017-03-17: Awaitility `3.0.0-rc1` is released. It includes several bug fixes and some major (non-backward compatible) changes: 
  
   1. The proxy creation is now done by bytebuddy instead of cglib and this has been extracted to its own project called `awaitility-proxy`. This means that if you need to use proxies depend on this project in addition to vanilla `awaitility`:
        ```xml    
        <dependency>
            <groupId>org.awaitility</groupId>
            <artifactId>awaitility-proxy</artifactId>
            <version>3.0.0-rc1</version>
        </dependency>
        ``` 
       
        You create a proxy when you do:
    
        ```java
        await().untilCall( to(someObject).someMethod(), is(4) );
        ```
      
        The `to` method has been moved to "org.awaitility.proxy.AwaitilityClassProxy" in the `awaitility-proxy` project.
  2. The `until(Runnable ...)` method in `org.awaitility.core.ConditionFactory` is renamed to `untilAsserted(Runnable ...)`. This means that if you previously did:
    
        ```java
        await().until(() -> assertThat(something()).isEqualTo("Something"));
        ```   

        you now need to do:

        ```java
        await().untilAsserted(() -> assertThat(something()).isEqualTo("Something"));
        ```
 
    To use it depend on:
        
    ```xml    
    <dependency>
        <groupId>org.awaitility</groupId>
        <artifactId>awaitility</artifactId>
        <version>3.0.0-rc1</version>
    </dependency>
    ```     
* 2016-06-17: [Awaitility 2.0.0](http://dl.bintray.com/johanhaleby/generic/awaitility-2.0.0.zip) is released with support for [at least](/docs/usage/timeouts/#example-11---at-least) expressions as well as upgraded [Groovy](/docs/groovy/) and [Scala](/docs/scala/) support. See [release notes](/release-notes/2-0/) for more details.
* 2016-06-17: Awaitility has a new website, [http://www.awaitility.org](http://www.awaitility.org). Feel free to update your bookmarks. 
* 2015-11-27: [Awaitility 1.7.0](http://dl.bintray.com/johanhaleby/generic/awaitility-1.7.0.zip) is released with support for non-fixed [poll intervals](/docs/usage/polling/). By default Awaitility ships with [fibonacci](/docs/usage/polling/#fibonacci-poll-interval), [iterative](/docs/usage/polling/#iterative-poll-interval) and ability to [roll your own](/docs/usage/polling/#custom-poll-interval). To simplify custom poll intervals [Duration](/docs/usage/timeouts/#durations) has been updated with methods such as `plus`, `minus`, `multiply` and `divide`. A new helper method called [matches](/docs/usage/exceptions/#example-10---checked-exceptions-in-runnable-lambda-expressions) has also been added to Awaitility to reduce boiler plate code when creating lambda expressions that call methods that throws exception. See [change log](http://github.com/awaitility/awaitility/raw/master/changelog.txt) for details and see [this blog](http://code.haleby.se/2015/11/27/non-fixed-poll-intervals-in-awaitility/) for additional info.
* 2015-09-27: [Awaitility 1.6.5](http://dl.bintray.com/johanhaleby/generic/awaitility-1.6.5.zip) is released with support for [ignoring exceptions](/docs/usage/exceptions/#example-9---ignoring-exceptions). 
* 2015-09-14: [Awaitility 1.6.4](http://dl.bintray.com/johanhaleby/generic/awaitility-1.6.4.zip) is released. See [change log](http://github.com/awaitility/awaitility/raw/master/changelog.txt) for details.
* 2015-07-20: Awaitility has moved to GitHub. From now on the old <a href="https://code.google.com/p/awaitility/">Google Code page</a> should not be used anymore. All issues are reported here on GitHub and the documentation is migrated.
* 2014-11-28: [Awaitility 1.6.3](http://dl.bintray.com/johanhaleby/generic/awaitility-1.6.3.zip) is released. See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for details. 
* 2014-10-15: [Awaitility 1.6.2](http://dl.bintray.com/johanhaleby/generic/awaitility-1.6.2.zip) is released with
improved support for [Condition Evaluation  Listeners](/docs/usage/listeners/#condition-evaluation-listener), [Groovy 2.3 Trait support](/docs/groovy/#prior-to-200-using-groovy-23-and-above) and [deadlock detection](/docs/usage/threads/#deadlock-detection). See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for more details.
* 2014-07-03: [Awaitility 1.6.1](http://dl.bintray.com/johanhaleby/generic/awaitility-1.6.1.zip) is released with support for [Condition Evaluation Listeners](/docs/usage/listeners/#condition-evaluation-listener) as well as various bug fixes. See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for more details.
* 2014-04-23: [Awaitility 1.6.0](http://dl.bintray.com/johanhaleby/generic/awaitility-1.6.0.zip) is released with [support](/docs/usage/assertions/) for <a href="http://joel-costigliola.github.io/assertj/">AssertJ</a> and <a href="https://code.google.com/p/fest/">Fest Assert</a> assertions as well as better support for [Java 8](/docs/usage/basics/#example-7---java-8). See <a href="http://www.jayway.com/2014/04/23/java-8-and-assertj-support-in-awaitility-1-6-0/">this blog</a> for some examples and have a look at the [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for more details. 
* 2014-01-27: [Awaitility 1.5.0](http://dl.bintray.com/johanhaleby/generic/awaitility-1.5.0.zip) is released. See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for details. 
* 2013-11-26: [Awaitility 1.4.0](http://awaitility.googlecode.com/files/awaitility-1.4.0.zip) is released. See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for details. 
* 2013-02-16: [Awaitility 1.3.5](http://awaitility.googlecode.com/files/awaitility-1.3.5.zip) is released. See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for details. 
* 2012-02-14: Awaitility was presented at [JFokus](http://www.jfokus.se/jfokus/).
* 2012-02-13: [Awaitility 1.3.4](http://awaitility.googlecode.com/files/awaitility-1.3.4.zip) is released. See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for details. 
* 2011-11-16: Awaitility was [presented](http://www.devoxx.com/display/DV11/Quickie+Day+3) at [Devoxx 2011](http://www.devoxx.com/display/DV11/Home) in Antwerp.
* 2011-09-22: [Awaitility 1.3.3](http://awaitility.googlecode.com/files/awaitility-1.3.3.zip) is released with better support for [atomic data structures](/docs/usage/basics/#example-5---atomic).
* 2011-04-03: [Awaitility 1.3.2](http://awaitility.googlecode.com/files/awaitility-1.3.2.zip) is released with a few bugs fixes and smaller improvements. See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for details. 
* 2011-04-03: Presentation from [Jayway](http://www.jayway.com)'s K-Helg is [online](http://awaitility.googlecode.com/files/awaitility-khelg-2011.pdf).
* 2010-11-14: [Awaitility 1.3.1](http://awaitility.googlecode.com/files/awaitility-1.3.1.zip) is released with [Groovy](/docs/groovy/) support. See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for details.
* 2010-10-18: [Awaitility 1.3](http://awaitility.googlecode.com/files/awaitility-1.3.zip) is released with [Scala](/docs/scala/) and [fieldIn](/docs/usage/basics/#example-4---fields) support. See [release notes](/release-notes/1-3/) for details.
* 2010-09-12: [Awaitility 1.2.1](http://awaitility.googlecode.com/files/awaitility-1.2.1.zip) is released. See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for details.
* 2010-08-30: [Awaitility 1.2](http://awaitility.googlecode.com/files/awaitility-1.2.zip) is released. It improves error messages on timeouts to include actual value from the last poll.
* 2010-08-25: [Awaitility 1.1](http://awaitility.googlecode.com/files/awaitility-1.1.zip) is released. Main enhancement is better default error messages on timeouts. See [change log](http://github.com/jayway/awaitility/raw/master/changelog.txt) for more details.
