# Brief: stop-own-folder

## What

The test fixture's cleanup stops every hc core of a session in the folder that core runs on, instead of one folder the caller names. This covers the sweep of dead test workers and the ordinary stop of a fixture core.

## Why

A test core can die and be replaced by a new one that runs on the fixture's outer folder. Cleanup finds that core by its session name but asks only the inner `core` folder to stop, gets `stopped:false` and fails after 90 seconds. Every later test run on the machine that starts a real core then fails until a person stops the stray core by hand (Tamdoma/akrogon#217).

## Done-criteria

1. Sweeping a dead worker whose core runs on the outer folder ends that core and removes the worker's folder.
2. Stopping a fixture core whose original process was killed and replaced by a core on the outer folder ends the replacement and removes the fixture's folder.
3. When two cores of one session run on different folders, one that does not answer does not keep the other from being stopped within the same deadline.
4. A core that cannot be reached still makes cleanup fail within its deadline, with the folder kept; the error names the session, the folder each stop was sent to and hc's answer; a later cleanup finishes once the core is reachable.
