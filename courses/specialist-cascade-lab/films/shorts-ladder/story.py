"""Each pair of lines is one spoken scene. Shots show results from examples.py."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Scene:
    heading: str
    lines: tuple
    picture: str
    output: bool = True


@dataclass(frozen=True)
class Film:
    slug: str
    title: str
    scenes: tuple
    answer: int = 1


def scene(heading, first, second, picture, output=True):
    return Scene(heading, (first, second), picture, output)


FILMS = (
    Film("part-01-giant-brain-bottleneck", "Who needs a review?", (
        scene("Who needs a review?", "Five parcels need stamps.", "Should all five wait for the Senior planner?", "Four domestic parcels and one customs parcel wait for the Senior planner."),
        scene("Open a second lane", "The Fast sorter stamps domestic mail in one second.", "Four parcels can go straight through.", "Four domestic parcels move through the Fast sorter lane. The customs parcel goes to the Senior planner."),
        scene("One customs form", "The overseas parcel needs customs paperwork.", "The Senior planner takes three seconds to check it.", "Only the overseas parcel needs a planner review."),
        scene("Count reviews", "Both desks finish.", "Five planner reviews fall to one.", "The Senior planner spends fifteen seconds reviewing all five parcels, or three seconds reviewing just the customs parcel."),
    )),
    Film("part-02-overconfident-small-specialist", "Would you stamp this return?", (
        scene("Would you stamp it?", "The Fast sorter stamps ordinary mail.", "It picks domestic for this overseas return. Trust it?", "An overseas return gets a proposed domestic stamp."),
        scene("A confident mistake", "It picks a domestic stamp with near certainty.", "Customs sends the parcel back.", "The Fast sorter gives its domestic stamp a 99% score. Customs rejects the stamp."),
        scene("Check its track record", "Try three unfamiliar overseas returns.", "All three come back.", "Under “3 returns rejected,” a red X marks each of three previously unseen returns."),
        scene("Send returns for review", "The Senior planner checks unfamiliar returns.", "Test the Fast sorter before trusting it with them.", "The next overseas return goes to the Senior planner for review."),
    )),
    Film("part-03-hard-invariant-guardrails", "Can the desk afford the stamp?", (
        scene("Can the desk pay?", "This parcel desk has a strict postage budget.", "Should the Fast sorter start pricing a stamp?", "A postage wallet holds four coins. A stamp costs at least three."),
        scene("Try a different wallet", "Count the coins first.", "The Senior planner holds parcels with too few coins.", "A second wallet has only two coins, below the three-coin minimum. The Senior planner holds the parcel."),
        scene("Four coins again", "Four coins cover the basic stamp.", "Does the extra fee fit too?", "Back at the four-coin wallet, the Fast sorter proposes a three-coin stamp. Four coins cover it."),
        scene("4 coins kept", "Block the purchase and ask the Senior planner.", "All four coins stay put.", "The basic stamp costs three coins. A two-coin fee brings the total to five, so the desk blocks the purchase and keeps all four coins."),
    )),
    Film("part-04-data-leakage-mirage", "Has the Fast sorter seen this parcel?", (
        scene("Seen this parcel before?", "The Fast sorter aces its test on parcel scans.", "Would you trust it with tomorrow's mail?", "The test card reads “12 test scans scored.” The Fast sorter chose the right stamp for every scan."),
        scene("Two scans, one parcel", "It saw each parcel during practice.", "It remembers which stamp each tracking number got.", "Pickup scans used for practice carry the same tracking IDs as delivery scans on the test."),
        scene("Keep scans together", "Move every scan of one parcel together.", "Test on unseen parcels.", "Both scans of parcel G stay in the test pile. Both scans of A stay in practice."),
        scene("Try fresh mail", "The perfect score disappears.", "A memorized tracking number is useless on a fresh box.", "The same memory rule gets only six of twelve test scans right on new parcels."),
    )),
    Film("part-05-end-to-end-replay-bakeoff", "Which sorter keeps the belt running?", (
        scene("Three sorters", "Three sorters get the same six parcels.", "Which belt keeps moving?", "Three sorters each face the same batch. Parcels one to six are numbered from left to right."),
        scene("Let mistakes carry forward", "Give each sorter its own belt.", "One jam strands every parcel behind it.", "The second parcel is a large plain carton. The fourth carries a gold wineglass symbol. A cross marks the fourth slot as the belt stops."),
        scene("Deliveries", "Sorting by delivery zone jams on a large box.", "Size misses glass. The trained Fast sorter checks both.", "By zone jams on the big box. By size drops the glass and the belt jams. The trained Fast sorter checks size and glass and delivers all six."),
        scene("Count deliveries", "Count deliveries.", "Keep the trained sorter only if it beats both simple rules.", "By zone: one delivery. By size: three. Fast sorter: six. The footer reads “Interactive studio: freetolearn.world”."),
    ), answer=2),
)
