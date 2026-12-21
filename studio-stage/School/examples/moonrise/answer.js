// Recorded Qwen2.5 7B reply, with a different name to run beside job.js.
// Only the function belongs in the page. The reply also printed a test.
function recordedOrder(role, sing, pack, close) {
  const crewOrder = [pack, close, sing];
  const singerOrder = [sing, pack, close];
  return role === 'crew' ? crewOrder : singerOrder;
}
