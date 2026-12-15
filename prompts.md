# PROMPTS.md

A quick overview of how AI was used in this repo versus what was done manually, and why.

## Approach

I treated AI as a helper, not a replacement for understanding what I'm building. I mostly used it in two situations:

1. **Learning new things.** When I ran into a concept, tool, or pattern I hadn't used before, I used AI to get a quick explanation and a starting point. I then read through it, tested it, and adjusted it until I understood why it worked.
2. **Repetitive coding.** For boilerplate and repeated patterns, AI saved time. I still reviewed everything it produced before committing it.

Anything involving design choices, test strategy, or deciding what to cover was done by me.

## What was done manually

- Deciding the overall structure of the test suite and what to cover
- Writing and designing the test scenarios
- Choosing locators and checking them against the real application

## Where AI helped

- Debugging failing tests and flaky behavior
- Reviewing and cleaning up all code before it went into the repo
- **Repetitive page object code:** AI generated boilerplate such as constructors, locator declarations and doc comments.
- **Unfamiliar Playwright features:** AI explained how certain APIs behave and gave small examples. This was faster than digging through docs for every detail, though I still checked the docs when something wasn't clear.
- Fixing test that was blocked by CloudFlare, and helping with eliminating flakyness in the same test.
