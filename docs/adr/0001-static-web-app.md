# ADR 0001: static web application

**Status**: accepted

**Context.** Players need quick answers, mostly on a phone while playing. The data is small and changes only with game patches.

**Alternatives**

- _Spreadsheet_: quick to create, but awkward on a phone and hard to test.
- _Mobile or desktop application_: requires installation and separate builds.
- _Web application with a server_: adds cost and maintenance with nothing to store.

**Decision.** Static site with React, Vite and TypeScript. The data is included in the build and calculations run in the browser.

**Consequences.** Free hosting, privacy by default and easy sharing. New data requires publishing again.
