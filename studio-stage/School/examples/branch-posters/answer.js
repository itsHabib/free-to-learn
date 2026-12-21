// We reviewed this local Qwen2.5 7B reply and removed its Markdown fences.
// The wrapper keeps its function separate from your own mix.js.
const workedPoster = (() => {
function mixPoster(original, designer, promoter, cityChoice) {
  const mergedCity = mergeSetting(original.city, designer.city, promoter.city);
  const mergedInk = mergeSetting(original.ink, designer.ink, promoter.ink);

  if (mergedCity === null && cityChoice !== null) {
    return { city: cityChoice, ink: mergedInk };
  }

  return { city: mergedCity, ink: mergedInk };
}

return mixPoster;
})();
