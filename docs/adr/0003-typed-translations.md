# ADR 0003: typed translations without a library

**Status**: accepted

**Context.** The interface needs English and Spanish (Brazilian Portuguese was added later in the same way). Texts include values, such as names and levels.

**Alternatives**

- _i18next with react-i18next_: widely known and prepared for many languages, but adds weight and refers to texts by string keys, which the compiler does not check without extra setup.
- _Own dictionaries_: plain TypeScript objects, with functions for the texts that include values.

**Decision.** Own dictionaries. English defines the type, so a missing or misspelled text is a compilation error, in line with the rule of not using magic strings. Number formats come from the `Intl` of the browser.

**Consequences.** Every language is included in the download, which is small with two. Reconsider a library if translators need external files, or if a language needs complex plural rules.
