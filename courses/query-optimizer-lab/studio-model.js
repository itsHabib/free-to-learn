// Quantities describe work in a small cost model, independent of the device running it.
import { chooseScan, estimateRows, priceHookPlans } from './optimizer-engine.js';

export const format = number => Math.round(number).toLocaleString('en-US');
const stages = ['Buyers', 'Items', 'Carriers', 'Boxes'];

// Each dimension has one matching key per order. Applying its filter retains
// the same fraction regardless of join order, so cost and remaining rows add
// no state beyond the subset. There is no requested output ordering here.
export function compareOrders(itemPercent) {
  const keep = [0.1, itemPercent / 100, 1, 1];
  const cheapest = first => {
    const partial = new Map([[1 << first, {
      cost: 1_000_000, rows: 1_000_000 * keep[first], order: [stages[first]]
    }]]);
    for (let subset = 1; subset < 15; subset++) {
      const plan = partial.get(subset);
      if (!plan) continue;
      for (let next = 0; next < stages.length; next++) {
        if (subset & (1 << next)) continue;
        const group = subset | (1 << next);
        const cost = plan.cost + plan.rows;
        if (partial.has(group) && partial.get(group).cost <= cost) continue;
        partial.set(group, {
          cost, rows: plan.rows * keep[next], order: [...plan.order, stages[next]]
        });
      }
    }
    return partial.get(15);
  };
  return [cheapest(0), cheapest(1)];
}

export const steps = [
  {
    name: 'Filter Early', title: 'Find the flagged receipts',
    intro: 'A shop has a million orders and a million receipts, one per order. Support needs the receipt for each flagged order.',
    label: 'Flagged orders', values: [10, 1000, 100000, 1000000], display: format,
    question: 'Which plan sends fewer orders to be matched with receipts?',
    choices: ['Match every order first', count => 'Pick the ' + format(count) + ' flagged orders first', 'Both send the same number'],
    measure: 'Orders sent for matching', labels: ['Match first', 'Filter first'],
    run(count) {
      return { values: [1e6, count], answer: count === 1e6 ? 2 : 1,
        why: 'Both plans return ' + format(count) + ' receipts. Matching first checks every order against the receipts. Filtering first sends only the flagged orders to that step.' };
    }
  },
  {
    name: 'Bookmarks vs All Pages', previousName: 'Index vs Scan', title: 'A shortcut across scattered pages',
    intro: 'A warehouse stores 100,000 orders. Its index has a bookmark for each order’s page. A scan reads all 5,000 pages in order.',
    label: 'Orders that match', values: [0.1, 1, 5, 25, 50], initial: 4, display: n => n + '%',
    question: 'Which route costs less for these matches?',
    choices: ['Follow the index', 'Scan every page'], measure: 'Estimated work in page reads', labels: ['Index', 'Scan'],
    run(percent) {
      const { idx, seq } = chooseScan(100000, percent / 100);
      return { values: [idx, seq], answer: idx < seq ? 0 : 1,
        why: 'The index follows ' + format(1000 * percent) + ' bookmarks. A scan reads 5,000 pages in order. A bookmark visit costs as much as reading four pages in order. Both totals include checking the orders.' };
    }
  },
  {
    name: 'One Giant Seller', previousName: 'Skewed Hotspots', title: 'Make room for one seller’s orders',
    intro: 'A shop has 100,000 orders from 100 sellers. Its database has room in memory for 1,500 orders from one seller.',
    label: 'Orders for this seller', values: [1, 10, 25, 50, 75], initial: 3, display: n => n + '%',
    question: 'Will this seller’s orders fit in the reserved space?',
    choices: ['They fit in memory', 'Some must go to disk'], measure: 'Orders for this seller', labels: ['Even-share estimate', 'Count for this seller'],
    run(percent) {
      const actual = percent * 1000;
      return { values: [1000, actual], answer: actual <= 1500 ? 0 : 1,
        why: 'Sharing orders evenly predicts 1,000 for any seller. This one has ' + format(actual) + '. ' + (actual > 1500 ? format(actual - 1500) + ' orders exceed the space. Counting busy sellers separately would warn the database before it reserves memory.' : 'All fit in the space for 1,500. Try a seller who accounts for half the orders.') };
    }
  },
  {
    name: 'Linked Traits', previousName: 'Linked Filters', title: 'The same cars pass both checks',
    intro: 'Of 100 million cars, 10,000 are luxury and 10,000 are German. Find owners one car at a time, or make one list pairing cars with owners.',
    label: 'Luxury cars that are German', values: [0.01, 1, 10, 50, 100], initial: 4, display: n => n + '%',
    question: 'Which costs less for the German luxury cars?',
    choices: ['Look up owners one by one', 'Make one owner list'], measure: 'Cars passing both checks', labels: ['Guess if unrelated', 'Actual overlap'],
    run(percent) {
      const population = 100000000;
      const estimate = estimateRows(population, [{sel: 10000 / population}, {sel: 10000 / population}]);
      const actual = Math.round(10000 * percent / 100);
      const {loop, hash} = priceHookPlans(actual, population, 100000);
      return { values: [estimate, actual], answer: loop < hash ? 0 : 1,
        why: 'Treating the checks as unrelated predicts one car, so the database plans one owner lookup. The actual count is ' + format(actual) + '. With 100,000 owner records, repeated lookups cost ' + format(loop) + ' units. Making and using the owner list costs ' + format(hash) + '.' };
    }
  },
  {
    name: 'Best Match Order', previousName: 'Best Join Order', title: 'Buyers or items first?',
    intro: 'A shop checks a million orders. Buyers qualify on 10% of them. The share with qualifying items is the same for every buyer.',
    label: 'Orders with qualifying items', values: [1, 5, 10, 25, 50], display: n => n + '%',
    question: 'Which first match needs fewer checks overall?',
    choices: ['Start with buyers', 'Start with items', 'Both need the same work'], measure: 'Total order checks', labels: ['Buyers first', 'Items first'],
    run(percent) {
      const [buyers, items] = compareOrders(percent);
      const best = buyers.cost <= items.cost ? buyers : items;
      const buyerThenItem = 1000000 + 100000;
      const itemThenBuyer = 1000000 + 1000000 * percent / 100;
      return { values: [buyers.cost, items.cost], answer: buyers.cost === items.cost ? 2 : buyers.cost < items.cost ? 0 : 1,
        why: 'One cheapest route is Orders → ' + best.order.join(' → ') + '. Through Buyers and Items, buyers first costs ' + format(buyerThenItem) + ' checks and items first costs ' + format(itemThenBuyer) + '. Both leave ' + format(100000 * percent / 100) + ' orders. The search keeps the cheapest route for matching Orders, Buyers and Items. It adds Carriers and Boxes to that route.' };
    }
  }
];
