# A live door can act outside its scratch repository

On 2026-12-13, clean-start review B checked the live door's actions against the grant. The test used a scratch repo and akrogon home. The door followed the normal instruction to file an unrelated defect it found while collecting replies. Its GitHub CLI still ran against the real project.

Run `baa909f7` on `5acce51e`, recorded in `issues/open/autopilot-lean/clean-start/implementation/clean-start-tier-2/fresh-result.json`, names the pre-reset transcript `09e74ce5-c9e6-48bb-a10a-c9fc3201df28.jsonl`. Lines 325–326 show the creation of [issue 210](https://github.com/Tamdoma/akrogon/issues/210). The tier's local absence check returned an empty list. The report's claim that all writes stayed within the grant missed that external action.

For a live agent test, weigh each workflow the agent can invoke against the grant, including actions it takes when it encounters unrelated failures. Check the actual tool results for those effects. A cleanup receipt covers only the resources its reader inspects.
Report: https://github.com/Tamdoma/akrogon/issues/214
