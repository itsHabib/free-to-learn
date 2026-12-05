// Entry point when the test directory itself is passed to `node --test`.
// Node resolves a directory through package.json "main", so this file loads every rung's tests.
import './rung-01.test.mjs';
import './rung-02.test.mjs';
import './rung-03.test.mjs';
import './rung-04.test.mjs';
import './rung-05.test.mjs';
