// After a sort, which screening should own the check mark and the ticket?
// rows is the new order. selected is the prior screening ID. oldRow starts at 0.
function afterSort(rows, selected, oldRow) {
  return rows[oldRow].id;
}
