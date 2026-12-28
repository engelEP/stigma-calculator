# ADR 0002: pure domain and generated data

**Status**: accepted

**Context.** The value of the project is in its numbers. The raw data uses cryptic keys and has exceptions, and formulas will change as the game is better understood.

**Decisions**

- Formulas live in `src/domain/` as pure functions, independent of React.
- A script turns the raw data into a compact, typed file. Raw keys and exceptions stay there.
- The generated file is committed, so building the app does not need the game or Python.

**Consequences.** Formulas can be tested without a browser, and a patch does not touch components. There is one more step when updating the data.
