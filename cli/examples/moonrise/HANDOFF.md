Write function cueOrder(role, sing, pack, close) for Encore in job.js. Reply with only that function in plain JavaScript, no code fences. The concert page supplies the times. Return an array of the three input numbers, each once and unchanged.

For role 'crew' use [pack, close, sing].
For role 'singer' use [sing, pack, close].

Check both cases without printing tests.
cueOrder('crew', 1298, 1305, 1320) -> [1305, 1320, 1298]
cueOrder('singer', 1293, 1305, 1320) -> [1293, 1305, 1320]

Reference from Free to Learn · moonrise
Adapt this line from shotOrder. Use role === 'crew' in place of atRidge and the concert times in both lists.
return atRidge ? [tripod, moon, leave] : [leave, tripod, moon];
