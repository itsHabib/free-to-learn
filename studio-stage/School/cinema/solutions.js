const cinemaWorked=(()=>{
function book(left) {
  return Math.max(0, left - 1);
}

function label(left) {
  if (left === 0) return "Sold out";
  if (left === 1) return "1 seat left";
  return left + " seats left";
}

// Each show ID stays with one film, date and time, even after sorting.
function afterSort(rows, selected, oldRow) {
  return selected;
}

// Sample the unfinished slide at the second tap before choosing a new target.
function retarget(move, time, target) {
  return redirect(move, time, target, true);
}

return {book,label,afterSort,retarget};
})();
