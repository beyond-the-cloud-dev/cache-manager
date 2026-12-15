---
name: cache-manager
description: Caching in Apex with Cache Manager (CacheManager.cls), one interface for the transaction cache and Platform Cache (org and session). Use when the same SOQL query, calculation or callout result is needed more than once, when adding a static Map as a cache, when calling Cache.Org or Cache.Session, when adding a cache partition, or when clearing stale cached data, in a project that contains CacheManager.cls. Not for caching SOQL queries in a project that already uses SOQLCache from SOQL Lib.
---

# Cache Manager

Three caches with the same methods: `contains`, `get`, `put`, `remove` and `getKeys`.

| Cache | Lives | Shared with | Use it for |
|---|---|---|---|
| `CacheManager.ApexTransaction` | Until the transaction ends | Nobody | The same query or calculation several times in one transaction |
| `CacheManager.DefaultOrgCache` | Across transactions | All users | Settings, reference data, tokens that are the same for everyone |
| `CacheManager.DefaultSessionCache` | Across transactions | One user's session | Data that depends on the user |

Start with `ApexTransaction`. It needs no setup and can't return old data from an earlier request.

## Rules

1. Don't call `Cache.Org` or `Cache.Session` directly, and don't create `static Map` caches. Use `CacheManager`.
2. Keys hold only letters and digits. `put` throws `IllegalArgumentException` for `user_1` or `user-1`.
3. Platform Cache can drop any value at any time. Always have code that loads the data again.
4. Never put data in `DefaultOrgCache` that some users must not see. It is shared by everyone and ignores sharing and field permissions.
5. Whoever changes the data clears the cache. Call `remove(key)` in the same code that saves the change.
6. Keep each key in one class that reads, fills and clears it.

## Pattern

```apex
public with sharing class BusinessHoursCache {
    private static final String KEY_PREFIX = 'businessHours';

    public static BusinessHours getByName(String name) {
        String key = KEY_PREFIX + name.replaceAll('[^a-zA-Z0-9]', '');

        BusinessHours cached = (BusinessHours) CacheManager.DefaultOrgCache.get(key);
        if (cached != null) {
            return cached;
        }

        List<BusinessHours> found = [SELECT Id, Name, TimeZoneSidKey FROM BusinessHours WHERE Name = :name LIMIT 1];
        if (found.isEmpty()) {
            return null;
        }

        CacheManager.DefaultOrgCache.put(key, found[0]);
        return found[0];
    }

    public static void clear(String name) {
        CacheManager.DefaultOrgCache.remove(KEY_PREFIX + name.replaceAll('[^a-zA-Z0-9]', ''));
    }
}
```

- Call `get` once and check for `null`. With Platform Cache the value can disappear between `contains` and `get`.
- Use `contains` only when `null` is a valid cached value. `put(key, null)` stores it, and `contains` then returns `true`.
- Record Ids are valid keys. Add a prefix to keep kinds of data apart: `'accountTree' + accountId`.
- Removing other characters can make two names equal, such as `A-B` and `AB`. When that matters, build the key from an Id.
- In a bulk method query all missing records at once. Don't run one query per key in a loop.

## Platform Cache setup

`DefaultOrgCache` and `DefaultSessionCache` use the partition named `Default`. It is in the repo under `cachePartitions`, or create it in **Setup → Platform Cache**.

If the partition is missing or has no capacity, nothing fails: the cache works as a transaction cache. Code keeps working, but every request loads the data again. Check the partition when the cache seems to have no effect.

If the deployment fails with `Total allocated capacity exceeds the org limit`, lower the capacities in the partition's file.

`put` has no setting for how long a value is kept, so the defaults of Platform Cache apply.

### Another partition

Add a property in `CacheManager.cls`, next to the default ones:

```apex
public final static Cacheable PricingOrgCache {
    get {
        return getOrgCache('Pricing');
    }
}
```

SOQL Lib brings its own copy of `CacheManager.cls`, with `SOQLOrgCache` and `SOQLSessionCache`. A project can have only one class with this name, so keep one file with the properties of both. Replacing one copy with the other breaks the compilation.

## Tests

```apex
@IsTest
private class BusinessHoursCacheTest {
    @IsTest
    static void queriesOnlyOnce() {
        String name = [SELECT Name FROM BusinessHours WHERE IsDefault = TRUE LIMIT 1].Name;

        Test.startTest();
        BusinessHoursCache.getByName(name);
        BusinessHoursCache.getByName(name);
        Integer queries = Limits.getQueries();
        Test.stopTest();

        Assert.areEqual(1, queries, 'The second call should use the cache.');
    }

    @IsTest
    static void queriesAgainAfterClear() {
        String name = [SELECT Name FROM BusinessHours WHERE IsDefault = TRUE LIMIT 1].Name;

        Test.startTest();
        BusinessHoursCache.getByName(name);
        BusinessHoursCache.clear(name);
        BusinessHoursCache.getByName(name);
        Integer queries = Limits.getQueries();
        Test.stopTest();

        Assert.areEqual(2, queries, 'The cache should be empty after clear().');
    }
}
```

Each test method starts with an empty cache. The tests pass with and without a partition, because of the fallback.

## Common mistakes

| Mistake | Fix |
|---|---|
| `put('user_' + userId, ...)` | `put('user' + userId, ...)` |
| `if (cache.contains(key)) { return cache.get(key); }` with Platform Cache | Call `get` once and check for `null` |
| User-specific data in `DefaultOrgCache` | `DefaultSessionCache`, or the user's Id in the key |
| Data changes but the old value comes back | Call `remove(key)` where the data is saved |
| Relying on the session cache in a batch, a queueable or a scheduled job | There may be no session there, and the cache then works for one transaction only. Use the org cache |
| Caching `UserInfo.getUserId()` or other cheap calls | Don't cache it |
