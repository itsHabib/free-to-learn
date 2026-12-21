(function () {
  "use strict";

  const COPY = {
    en: {
      skip: "Skip to the four doors",
      backSchool: "← Free to Learn School",
      eyebrow: "Ages 3 to Adult · 4 Open Doors · 100% Offline & Free",
      titleLead: "Algorithmic thinking, ",
      titleEm: "from spoons to state machines.",
      lead:
        "A 3-year-old checking whether Kit AND his drum are on the bus, a 7-year-old watching a wind-up beaver serve pancakes to a frog on a river island, and an engineer shrinking a broken state machine are practicing the exact same habits of mind. Pick any door—no logins, no timers, no locked levels.",
      rosettaSlug: "Rosetta Thread · 5 Core Habits",
      rosettaTitle: "Same Invariant, Four Doors",
      rosettaHint: "Tap an idea to trace how it grows from age 3 to adulthood.",
      tabs: {
        preconditions: "Preconditions",
        loops: "Stopping Loops",
        branching: "Branching",
        search: "Search & Cost",
        counterexamples: "Counterexamples",
      },
      doorsSlug: "Choose Where to Begin",
      doorsTitle: "Four Doors into One School",
      doorsSub:
        "Start by what you want to play or build today. Switch freely between kitchen props, picture cards, and live code.",
      spotPrefix: "In this door: ",
      rungs: [
        {
          age: "Rung 1 · Ages 3–5",
          status: "Ready Now · 4 Worlds + PDFs",
          title: "Little Directors — Knock Twice",
          desc:
            "Pre-reader touch, voice, and kitchen-table logic with Kit, Plum, and Dot. Spot who needs a spoon at Moon Café, flip upside-down cocoa cups, search under the bus seat, and hold the bus until BOTH Kit AND his drum are aboard.",
          cta: "Open 4 Worlds & Printables →",
          href: "kids/index.html",
        },
        {
          age: "Rung 2 · Ages 6–9",
          status: "Ready Now · Tack’s River",
          title: "Rule Builders & Breakers — Tack’s River",
          desc:
            "Snap visual and word cards onto Tack the wind-up beaver. Laugh when a tempting “Until dry land” loop serves six pancakes to a surprised frog on a mid-river island, rewind step-by-step, and build a counterexample river that breaks a grown-up’s rule.",
          cta: "Launch Tack’s River →",
          href: "river/index.html",
        },
        {
          age: "Rung 3 · Ages 10–14",
          status: "Ready Now · 3 Worlds + ARENA1",
          title: "Game & Rule Hackers — Crystal Arena",
          desc:
            "Exploit real bugs in playable mini-games first—farm 5 crystals by standing still on a level-triggered pad, race a pizza counter to −1 slices, and lure a greedy bot through three lava tolls—then flip the live 12-line rule beside the arena.",
          cta: "Launch 3 Rule-Hacking Worlds →",
          href: "arena/index.html",
        },
        {
          age: "Rung 4 · Ages 15+ & Adults",
          status: "Ready Now · 6-Chapter Book + CLI",
          title: "Algorithmic Thinking Lab — Book & Terminal",
          desc:
            "Bridge everyday programming to systems engineering: hash signatures vs. O(N²) scans, recursion trees collapsing into memoization, (node, state) shortest paths where visited[node] lies, and shrinking counterexamples.",
          cta: "Read 6-Chapter Book & Field Card →",
          href: "thinking/index.html",
        },
      ],
      cliSlug: "Native Offline Studio · Mac & Windows",
      cliTitle: "Open any door straight from your terminal",
      cliDesc:
        "Double-click Open School.command (Mac) or Open School.cmd (Windows), or launch any rung directly with the local ftl binary—zero cloud accounts, zero internet required.",
      cmdAlgo: "Open this 4-rung Algorithmic Thinking wing",
      cmdKids: "Ages 3–5 · Knock Twice 4 worlds & PDFs",
      cmdRiver: "Ages 6–9 · Tack’s River & Counterexamples",
      cmdArena: "Ages 10–14 · Crystal Arena, Pizza Queue & Bot Race",
      cmdThinking: "Ages 15+ · 6-Chapter Book, Field Card & ftl viz",
      footBack: "← Back to Free to Learn School",
      footNote: "Free to Learn · 100% Free, Offline & Ad-Free",
      footLib: "Browse 43 Systems Courses →",
      threads: {
        preconditions: {
          summary:
            "An action is only safe when its required state holds BEFORE you move—whether that means checking the drum is on the bus, laying a plank before stepping, or enforcing a ring-buffer contract.",
          stages: [
            {
              age: "Age 3 · Rung 1",
              title: "Wait for Kit AND Drum",
              detail: "Hold the Moon Bus until Kit_in ∧ drum_in, and match 1 spoon per bowl [1,1,1].",
              node: "Kit + Drum ✓",
            },
            {
              age: "Age 7 · Rung 2",
              title: "Plank Before Step",
              detail: "Stepping onto open water splashes into the rescue boat; LAY requires water ahead.",
              node: "Lay → Step",
            },
            {
              age: "Age 12 · Rung 3",
              title: "Edge-Triggered Pad",
              detail: "Standing still farms infinite crystals unless pos !== prevPos guards the trigger.",
              node: "pos !== prev",
            },
            {
              age: "Adult · Rung 4",
              title: "Idempotent State Machines",
              detail: "Pre/post-condition guards and deduplicated receipts keep retries from corrupting state.",
              node: "Guard Contract",
            },
          ],
        },
        loops: {
          summary:
            "Fixed counts break the day the world changes size. Real stopping rules test an observable condition before each pass—including the 0-pass boundary when you already arrived.",
          stages: [
            {
              age: "Age 3 · Rung 1",
              title: "Count & Stop on the Beat",
              detail: "Tap two drum beats with Kit and stop cleanly instead of tapping forever.",
              node: "2 Beats · Stop",
            },
            {
              age: "Age 7 · Rung 2",
              title: "Swelling River & Until Bell",
              detail: "Repeat 5 falls short at width 8; Until BELL_AHEAD handles width 8 and 0-water docks.",
              node: "Until Bell",
            },
            {
              age: "Age 12 · Rung 3",
              title: "Oven Batch while vs. Single if",
              detail: "A single if after an 8-slice pizza bake strands waiting FIFO guests; while drains every covered order.",
              node: "while Drain",
            },
            {
              age: "Adult · Rung 4",
              title: "Loop Invariants & Two-Pointers",
              detail: "Maintain a proved window invariant to collapse O(N²) nested scans into one O(N) pass.",
              node: "O(N) Invariant",
            },
          ],
        },
        branching: {
          summary:
            "One blind sequence cannot survive mixed terrain. Branching inspects current state and chooses the right action for each case without leaking across branches.",
          stages: [
            {
              age: "Age 3 · Rung 1",
              title: "Cup Up vs. Upside-Down",
              detail: "Dot’s striped cup is a hat! Flip upside-down cups upright before pouring warm cocoa.",
              node: "Up vs Down",
            },
            {
              age: "Age 7 · Rung 2",
              title: "If Water Ahead / Else Island",
              detail: "On water: Lay plank, then Step. On Frog Island: skip Lay and just Step across grass.",
              node: "If Water / Else",
            },
            {
              age: "Age 12 · Rung 3",
              title: "Ground Reset vs. Excursion Branch",
              detail: "if (here === '.') clears seen; else if (!seen.has(here)) scores once per excursion across touching pads.",
              node: "Reset / Score",
            },
            {
              age: "Adult · Rung 4",
              title: "Partitioned Decision Tables",
              detail: "Mutually exclusive guards and recursion base-case partitions leave zero unhandled states.",
              node: "Decision Table",
            },
          ],
        },
        search: {
          summary:
            "Finding a hidden target—or the cheapest route—means tracking which states you already explored and separating shortest hop-count from lowest total cost.",
          stages: [
            {
              age: "Age 3 · Rung 1",
              title: "Where’s Kit? (Under / On / Beside)",
              detail: "Eliminate hiding spots systematically on the yellow bus and under a folded kitchen towel.",
              node: "Eliminate Spots",
            },
            {
              age: "Age 7 · Rung 2",
              title: "Breadcrumb Post-Cart",
              detail: "Mark dead-end alleys and compare a 3-toll shortcut against a free longer road.",
              node: "Breadcrumbs",
            },
            {
              age: "Age 12 · Rung 3",
              title: "Lava-Toll Bot Race",
              detail: "Watch a greedy step-counter walk through 3 lava tolls while Dijkstra routes around.",
              node: "BFS vs Dijkstra",
            },
            {
              age: "Adult · Rung 4",
              title: "(node, keys_mask) State Graphs",
              detail: "When picking up a key changes reachability, visited[node] lies—search (node, state) pairs.",
              node: "(node, state)",
            },
          ],
        },
        counterexamples: {
          summary:
            "Passing three happy tests never proves a rule works. The signature move of computer science is crafting one small, concrete input that makes a tempting rule fail.",
          stages: [
            {
              age: "Age 3 · Rung 1",
              title: "Fool Your Grown-Up",
              detail: "Slide 1 real spoon onto Plum’s napkin or hide Kit under the towel to test Mom or Dad.",
              node: "1 Sneaky Spoon",
            },
            {
              age: "Age 7 · Rung 2",
              title: "Island on Square 0",
              detail: "Place an island right at the bank so a grown-up’s “Lay first” shortcut bonks on step 1!",
              node: "Island @ Cell 0",
            },
            {
              age: "Age 12 · Rung 3",
              title: "Break My Bot (ARENA1-...)",
              detail: "Paint a 5×5 or 7×7 canyon code where Greedy traps and BFS pays 3× Dijkstra’s lava toll.",
              node: "ARENA1-Code",
            },
            {
              age: "Adult · Rung 4",
              title: "Minimal Shrinking Proof",
              detail: "Automatically shrink a 50-event production outage trace down to a 3-step counterexample.",
              node: "3-Step Shrink",
            },
          ],
        },
      },
    },

    hi: {
      skip: "चारों दरवाज़ों पर जाएँ",
      backSchool: "← Free to Learn स्कूल",
      eyebrow: "उम्र 3 से बड़ों तक · 4 खुले दरवाज़े · 100% ऑफ़लाइन और मुफ़्त",
      titleLead: "एल्गोरिदमिक सोच — ",
      titleEm: "चम्मचों से स्टेट मशीन तक।",
      lead:
        "3 साल का बच्चा जब देखता है कि किट्टू और उसका ढोल दोनों बस में हैं या नहीं, 7 साल का बच्चा जब चाबी वाले ऊदबिलाव को नदी के टापू पर मेंढक को पैनकेक खिलाते देखता है, और एक इंजीनियर जब टूटी स्टेट मशीन सुधारता है—वे सब एक ही कंप्यूटर-साइंस आदत का अभ्यास कर रहे हैं। बिना लॉगिन या टाइमर के कोई भी दरवाज़ा चुनें।",
      rosettaSlug: "रोसेटा सूत्र · 5 मूल आदतें",
      rosettaTitle: "एक ही नियम, चार दरवाज़े",
      rosettaHint: "किसी भी विचार को चुनें और देखें कि उम्र 3 से बड़ों तक वह कैसे बढ़ता है।",
      tabs: {
        preconditions: "पूर्व-शर्त (Preconditions)",
        loops: "कब रुकें (Loops)",
        branching: "सही मोड़ (If / Else)",
        search: "खोज और रास्ता",
        counterexamples: "नियम तोड़ो (Counterexample)",
      },
      doorsSlug: "आज कहाँ से शुरू करेंगे?",
      doorsTitle: "एक ही स्कूल के चार दरवाज़े",
      doorsSub:
        "उम्र की कोई पाबंदी नहीं—घर के चम्मच-कप, चित्र कार्ड, या लाइव कोड के बीच बेझिझक आएँ-जाएँ।",
      spotPrefix: "इस दरवाज़े में: ",
      rungs: [
        {
          age: "चरण 1 · उम्र 3–5",
          status: "अभी खेलें · 4 खेल + प्रिंट PDF",
          title: "नन्हे निर्देशक — किट्टू, गोलू और बिंदु",
          desc:
            "बिना पढ़े स्पर्श, आवाज़ और घर की मेज़ के खेल। चाँद कैफ़े में देखो किसे चम्मच चाहिए, उल्टे कप सीधे पलटो, बस की सीट के नीचे ढूँढो, और किट्टू व ढोल दोनों के आने तक बस रोको।",
          cta: "चारों खेल और PDF खोलें →",
          href: "kids/index.html",
        },
        {
          age: "चरण 2 · उम्र 6–9",
          status: "अभी खेलें · टैक की नदी",
          title: "नियम बनाओ और परखो — टैक की नदी",
          desc:
            "चाबी वाले ऊदबिलाव टैक पर चित्र और शब्द कार्ड लगाएँ। देखें कैसे “सूखी ज़मीन तक” वाला नियम बीच नदी के मेंढक को पैनकेक खिला देता है, कदम-दर-कदम पीछे जाएँ, और बड़ों के नियम को हराने वाली नदी बनाएँ।",
          cta: "टैक की नदी खोलें →",
          href: "river/index.html",
        },
        {
          age: "चरण 3 · उम्र 10–14",
          status: "अभी खेलें · 3 खेल दुनिया + ARENA1",
          title: "गेम और नियम हैकर — क्रिस्टल एरीना",
          desc:
            "पहले खेल के असली बग पकड़ें—एक ही क्रिस्टल पैड पर खड़े रहकर 5 क्रिस्टल बटोरें, पिज़्ज़ा काउंटर को −1 पर पहुँचाएँ, और लालची बॉट को लावा टोल में फँसाएँ—फिर बगल में 12-लाइन का कोड सुधारें।",
          cta: "तीनों नियम-हैकर दुनिया खोलें →",
          href: "arena/index.html",
        },
        {
          age: "चरण 4 · उम्र 15+ और बड़े",
          status: "अभी पढ़ें · 6-अध्याय किताब + CLI",
          title: "एल्गोरिदमिक थिंकिंग लैब — किताब और टर्मिनल",
          desc:
            "साधारण कोड से सिस्टम्स इंजीनियरिंग तक का पुल: हैश सिग्नेचर बनाम O(N²), रिकर्शन से DP, (node, state) ग्राफ़ जहाँ visited[node] झूठ बोलता है, और सबसे छोटा काउंटरएग्ज़ाम्पल।",
          cta: "6-अध्याय किताब और फ़ील्ड कार्ड खोलें →",
          href: "thinking/index.html",
        },
      ],
      cliSlug: "ऑफ़लाइन स्टूडियो · Mac और Windows",
      cliTitle: "टर्मिनल से सीधे कोई भी दरवाज़ा खोलें",
      cliDesc:
        "Open School.command (Mac) या Open School.cmd (Windows) चलाएँ, या लोकल ftl प्रोग्राम से बिना इंटरनेट सीधे कोई भी चरण खोलें।",
      cmdAlgo: "चारों चरणों का मुख्य दरवाज़ा",
      cmdKids: "उम्र 3–5 · किट्टू के 4 खेल और PDF",
      cmdRiver: "उम्र 6–9 · टैक की नदी और काउंटरएग्ज़ाम्पल",
      cmdArena: "उम्र 10–14 · क्रिस्टल एरीना, पिज़्ज़ा कतार और बॉट दौड़",
      cmdThinking: "उम्र 15+ · 6-अध्याय किताब, फ़ील्ड कार्ड और ftl viz",
      footBack: "← Free to Learn स्कूल पर वापस",
      footNote: "Free to Learn · 100% मुफ़्त, ऑफ़लाइन और विज्ञापन-मुक्त",
      footLib: "43 सिस्टम्स कोर्स देखें →",
      threads: {
        preconditions: {
          summary:
            "कोई भी कदम तभी सुरक्षित है जब उसकी ज़रूरी शर्त पहले पूरी हो—चाहे बस चलने से पहले ढोल अंदर होना हो, कदम रखने से पहले पटरा बिछाना हो, या स्टेट-मशीन कॉन्ट्रैक्ट।",
          stages: [
            {
              age: "उम्र 3 · चरण 1",
              title: "किट्टू और ढोल दोनों!",
              detail: "जब तक किट्टू और ढोल दोनों बस में न हों, बस रोको; और हर कटोरी के साथ 1 चम्मच [1,1,1] मिलाओ।",
              node: "किट्टू + ढोल ✓",
            },
            {
              age: "उम्र 7 · चरण 2",
              title: "कदम से पहले पटरा",
              detail: "खुले पानी में कदम रखते ही छपाक! और सूखे टापू पर पटरा रखने पर लकड़ी टकराती है।",
              node: "पटरा → कदम",
            },
            {
              age: "उम्र 12 · चरण 3",
              title: "एज-ट्रिगर क्रिस्टल पैड",
              detail: "अगर pos !== prevPos की जाँच न हो, तो एक ही जगह खड़े रहकर अनगिनत क्रिस्टल मिल जाते हैं।",
              node: "pos !== prev",
            },
            {
              age: "बड़े · चरण 4",
              title: "आइडम्पोटेंट स्टेट मशीन",
              detail: "प्री/पोस्ट शर्तें और रसीद जाँच दोबारा आए संदेशों से डेटा बिगड़ने नहीं देतीं।",
              node: "स्टेट गार्ड",
            },
          ],
        },
        loops: {
          summary:
            "तय गिनती (Repeat 5) नदी चौड़ी होते ही टूट जाती है। असली लूप हर कदम से पहले सामने की स्थिति जाँचते हैं—यहाँ तक कि 0 कदम वाले किनारे पर भी!",
          stages: [
            {
              age: "उम्र 3 · चरण 1",
              title: "दो ताल पर रुकना",
              detail: "किट्टू के साथ ढोल की दो ताल बजाओ और ठीक समय पर रुको।",
              node: "2 ताल · रुको",
            },
            {
              age: "उम्र 7 · चरण 2",
              title: "चौड़ी नदी और घंटी तक",
              detail: "Repeat 5 चौड़ाई 8 पर फेल होता है; Until BELL_AHEAD हर चौड़ाई पर सही जगह रुकता है।",
              node: "घंटी आने तक",
            },
            {
              age: "उम्र 12 · चरण 3",
              title: "ओवन बैच while बनाम एक if",
              detail: "बेक के बाद सिर्फ़ एक if लगाने से बाकी FIFO कतार अटकी रह जाती है; while पूरा बैच परोसता है।",
              node: "while निकासी",
            },
            {
              age: "बड़े · चरण 4",
              title: "लूप इनवेरिएंट और टू-पॉइंटर",
              detail: "सही विंडो नियम O(N²) की दोहरी जाँच को एक तेज़ O(N) पास में बदल देता है।",
              node: "O(N) नियम",
            },
          ],
        },
        branching: {
          summary:
            "जब रास्ते में पानी भी हो और टापू भी, तब एक सीधा नियम काम नहीं करता। If / Else सामने की स्थिति देखकर सही कदम चुनता है।",
          stages: [
            {
              age: "उम्र 3 · चरण 1",
              title: "सीधा कप बनाम उल्टा कप",
              detail: "बिंदु का कप सिर पर टोपी बना है! कोको डालने से पहले उल्टे कप को सीधा पलटो।",
              node: "सीधा / उल्टा",
            },
            {
              age: "उम्र 7 · चरण 2",
              title: "अगर आगे पानी / वरना टापू",
              detail: "पानी हो तो पटरा रखो और बढ़ो; मेंढक का टापू हो तो बिना पटरे के सीधे कदम बढ़ाओ।",
              node: "अगर पानी / वरना",
            },
            {
              age: "उम्र 12 · चरण 3",
              title: "ज़मीन रीसेट बनाम पैड शाखा",
              detail: "if (here === '.') सेट साफ़ करता है; वरना (!seen.has(here)) प्रति दौरे एक क्रिस्टल देता है।",
              node: "रीसेट / स्कोर",
            },
            {
              age: "बड़े · चरण 4",
              title: "निर्णय तालिका (Decision Table)",
              detail: "साफ़ और अलग-अलग शाखाएँ हर केस को बिना ओवरलैप संभालती हैं।",
              node: "निर्णय तालिका",
            },
          ],
        },
        search: {
          summary:
            "छुपी चीज़ या सबसे सस्ता रास्ता ढूँढने के लिए याद रखना पड़ता है कि कहाँ देख चुके हैं—और सबसे कम कदम व सबसे कम ख़र्च का अंतर समझना पड़ता है।",
          stages: [
            {
              age: "उम्र 3 · चरण 1",
              title: "किट्टू कहाँ है? (नीचे / ऊपर)",
              detail: "बस की सीट और मुड़े तौलिए के नीचे एक-एक जगह जाँचकर सही ठिकाना ढूँढो।",
              node: "जगह पहचानो",
            },
            {
              age: "उम्र 7 · चरण 2",
              title: "डाक-गाड़ी की भूलभुलैया",
              detail: "बंद गलियों पर निशान लगाओ और महँगे छोटे रास्ते की तुलना मुफ़्त लंबे रास्ते से करो।",
              node: "रास्ते के निशान",
            },
            {
              age: "उम्र 12 · चरण 3",
              title: "लावा-टोल बॉट दौड़",
              detail: "लालची बॉट कम कदम गिनकर 3 लावा टोल में कूदता है, जबकि Dijkstra सुरक्षित रास्ता चुनता है।",
              node: "BFS बनाम Dijkstra",
            },
            {
              age: "बड़े · चरण 4",
              title: "(node, keys) स्टेट ग्राफ़",
              detail: "चाबी मिलने पर रास्ता बदलता है—सिर्फ़ visited[node] नहीं, पूरी (node, state) जोड़ी खोजें।",
              node: "(node, state)",
            },
          ],
        },
        counterexamples: {
          summary:
            "तीन आसान टेस्ट पास होने से कोई नियम पक्का नहीं होता। कंप्यूटर साइंस का सबसे तेज़ औज़ार है—एक ऐसा छोटा उदाहरण बनाना जो गलत नियम को पकड़ ले।",
          stages: [
            {
              age: "उम्र 3 · चरण 1",
              title: "बड़ों को चकमा दो!",
              detail: "खाने की मेज़ पर चुपके से एक चम्मच सरकाओ और देखो मम्मी-पापा पकड़ पाते हैं या नहीं।",
              node: "1 शरारती चम्मच",
            },
            {
              age: "उम्र 7 · चरण 2",
              title: "पहले खाने (0) पर टापू",
              detail: "किनारे के ठीक आगे टापू रख दो ताकि बड़ों का “पहले पटरा रखो” नियम पहले ही कदम पर अटक जाए!",
              node: "खाना 0 पर टापू",
            },
            {
              age: "उम्र 12 · चरण 3",
              title: "बॉट तोड़ो (ARENA1-...)",
              detail: "ऐसा 5×5 या 7×7 एरीना कोड पेंट करो जहाँ Greedy फँसे और BFS, Dijkstra से 3× टोल भरे।",
              node: "ARENA1-कोड",
            },
            {
              age: "बड़े · चरण 4",
              title: "सबसे छोटा काउंटरएग्ज़ाम्पल",
              detail: "50 घटनाओं वाले क्रैश लॉग को सिकोड़कर 3 कदमों का पक्का सबूत बनाना।",
              node: "3-कदम सबूत",
            },
          ],
        },
      },
    },

    "zh-Hans": {
      skip: "跳到四扇学习之门",
      backSchool: "← Free to Learn 学校首页",
      eyebrow: "3 岁到成人 · 四扇敞开的大门 · 100% 离线与免费",
      titleLead: "算法思维，",
      titleEm: "从餐桌小勺到状态机。",
      lead:
        "3 岁孩子检查奇奇和他的小鼓是不是都上了巴士，7 岁孩子看着发条海狸把六块松饼端给河心小岛上的青蛙，工程师把复杂的故障状态机缩成三步反例——他们练习的是同一种计算机科学思维。免登录、无计时器、不锁关卡，推开任意一扇门就能开始。",
      rosettaSlug: "罗塞塔主线 · 5 个核心习惯",
      rosettaTitle: "同一个不变量，四扇成长之门",
      rosettaHint: "点选任意核心概念，看看它如何从 3 岁一直生长到成人工程。",
      tabs: {
        preconditions: "前置条件",
        loops: "循环与停机",
        branching: "条件分支",
        search: "搜索与代价",
        counterexamples: "构造反例",
      },
      doorsSlug: "选择你的起点",
      doorsTitle: "同一所学校的四扇门",
      doorsSub:
        "按今天想玩或想造的东西进入——在家里的真勺子、图形规则卡与实时代码之间自由切换。",
      spotPrefix: "在这扇门里：",
      rungs: [
        {
          age: "第 1 阶 · 3–5 岁",
          status: "立即可玩 · 4 个互动世界 + 打印纸",
          title: "小小导演 — 敲两下世界",
          desc:
            "零识字门槛的触控、原声语音与餐桌游戏：在月亮咖啡馆找出谁缺小勺子、把倒扣的杯子帽翻正、在巴士座位底下捉迷藏，等奇奇和小鼓都上车再出发。",
          cta: "打开 4 个游戏与打印纸 →",
          href: "kids/index.html",
        },
        {
          age: "第 2 阶 · 6–9 岁",
          status: "立即可玩 · 塔克的小河",
          title: "规则建造与破解 — 塔克过河送早餐",
          desc:
            "把图形与文字指令卡扣到发条海狸塔克身上。看“直到看见干地”怎样一本正经把六块松饼喂给河心岛的青蛙，逐帧倒带找出原因，再亲手摆一条反例小河难住大人的程序。",
          cta: "进入塔克的小河 →",
          href: "river/index.html",
        },
        {
          age: "第 3 阶 · 10–14 岁",
          status: "立即可玩 · 3 大规则世界 + ARENA1",
          title: "游戏规则黑客 — 水晶竞技场",
          desc:
            "先在可玩的小游戏里利用真实漏洞——站在电平触发的水晶垫上原地刷满 5 颗水晶、把披萨计数器抢到 −1、把贪心机器人引向三道熔岩收费站——再修改旁边的 12 行实时代码。",
          cta: "进入 3 大规则黑客世界 →",
          href: "arena/index.html",
        },
        {
          age: "第 4 阶 · 15 岁+ 与成人",
          status: "立即可读 · 6 章互动书 + CLI",
          title: "算法思维实验室 — 互动书与终端工作台",
          desc:
            "连接日常代码与系统工程：哈希签名对比 O(N²) 扫描、递归树折叠为记忆化 DP、visited[node] 会说谎的 (node, state) 最短路，以及自动缩小反例。",
          cta: "阅读 6 章互动书与速查卡 →",
          href: "thinking/index.html",
        },
      ],
      cliSlug: "原生离线工作台 · Mac 与 Windows",
      cliTitle: "从终端一键打开任意一扇门",
      cliDesc:
        "双击 Open School.command (Mac) 或 Open School.cmd (Windows)，或直接用本地 ftl 程序启动任意阶段——无需账号，断网也能完整运行。",
      cmdAlgo: "打开四阶算法思维主展厅",
      cmdKids: "3–5 岁 · 敲两下 4 集游戏与餐桌 PDF",
      cmdRiver: "6–9 岁 · 塔克的小河与反例工坊",
      cmdArena: "10–14 岁 · 水晶竞技场、披萨队列与机器人赛跑",
      cmdThinking: "15 岁+ · 6 章互动书、速查卡与 ftl viz",
      footBack: "← 返回 Free to Learn 学校首页",
      footNote: "Free to Learn · 100% 免费、离线运行、零广告",
      footLib: "浏览全部 43 门系统工程课 →",
      threads: {
        preconditions: {
          summary:
            "动作只有在“前置状态已经满足”时才安全——无论是发车前确认小鼓也上了车、迈步前先铺木板，还是在状态机里守住环形缓冲区契约。",
          stages: [
            {
              age: "3 岁 · 第 1 阶",
              title: "等奇奇和小鼓都上车",
              detail: "奇奇在车上 ∧ 小鼓在车上才能开车；三碗热汤配三把小勺 [1,1,1]。",
              node: "奇奇 + 小鼓 ✓",
            },
            {
              age: "7 岁 · 第 2 阶",
              title: "先铺木板再迈步",
              detail: "直接迈进河水会掉进救援小船；往草地小岛铺木板则会咚的一声卡住。",
              node: "铺板 → 迈步",
            },
            {
              age: "12 岁 · 第 3 阶",
              title: "边沿触发水晶垫",
              detail: "缺少 pos !== prevPos 守卫时，原地等待就能无限刷水晶。",
              node: "pos !== prev",
            },
            {
              age: "成人 · 第 4 阶",
              title: "幂等状态机契约",
              detail: "前置/后置条件守卫与回执去重，确保网络重试不会把状态写坏。",
              node: "状态契约守卫",
            },
          ],
        },
        loops: {
          summary:
            "固定次数（重复 5 次）在河变宽的那天就会失效。真正的循环会在每一轮前先观察停止条件——包括河宽为 0 时一次都不做的边界。",
          stages: [
            {
              age: "3 岁 · 第 1 阶",
              title: "敲两下就稳稳停住",
              detail: "跟着奇奇拍两下鼓点就停下，而不是一直乱拍。",
              node: "敲 2 下 · 停",
            },
            {
              age: "7 岁 · 第 2 阶",
              title: "涨水的小河与直到铜铃",
              detail: "重复 5 次在 8 格河面会停在半路；“直到前方是铜铃”通吃所有河宽。",
              node: "直到前方铜铃",
            },
            {
              age: "12 岁 · 第 3 阶",
              title: "烤箱出炉 while 与单次 if",
              detail: "大盘披萨出炉后若只写单次 if 会让后续排队顾客卡住；while 循环按序连续出餐。",
              node: "while 连续出队",
            },
            {
              age: "成人 · 第 4 阶",
              title: "循环不变量与双指针",
              detail: "靠严谨的滑动窗口不变量，把 O(N²) 双重扫描压缩成一次 O(N) 遍历。",
              node: "O(N) 不变量",
            },
          ],
        },
        branching: {
          summary:
            "一条死板的指令序列走不过既有河水又有小岛的河道。条件分支先观察眼前状态，再为不同情况走对分支。",
          stages: [
            {
              age: "3 岁 · 第 1 阶",
              title: "杯口朝上 vs 倒扣当帽",
              detail: "点点把杯子倒扣在头上啦！倒热可可前先把倒扣的杯子翻正。",
              node: "朝上 vs 倒扣",
            },
            {
              age: "7 岁 · 第 2 阶",
              title: "如果前方是水 / 否则",
              detail: "前方是水：铺板再迈步；前方是青蛙小岛：不铺板，直接迈过草地。",
              node: "如果水 / 否则",
            },
            {
              age: "12 岁 · 第 3 阶",
              title: "踩回地面重置 vs 巡回记分",
              detail: "if (here === '.') 清空集合；else if (!seen.has(here)) 阻止相邻双踏板无限刷分。",
              node: "重置 / 记分",
            },
            {
              age: "成人 · 第 4 阶",
              title: "完备决策表与递归基例",
              detail: "互斥且完备的守卫分区，确保不漏掉任何边界状态。",
              node: "完备决策表",
            },
          ],
        },
        search: {
          summary:
            "寻找藏起来的目标或代价最低的路线，关键在于记录哪些状态已经探索过，并分清“步数最少”和“总代价最低”。",
          stages: [
            {
              age: "3 岁 · 第 1 阶",
              title: "奇奇在哪儿？（底下/里面）",
              detail: "在巴士红座椅和叠好的餐巾毛巾间逐一排查藏身位置。",
              node: "排查藏身处",
            },
            {
              age: "7 岁 · 第 2 阶",
              title: "邮车迷宫与面包屑",
              detail: "给死胡同留记号，比较过 3 道收费站的近路与免费绕远路。",
              node: "死胡同记号",
            },
            {
              age: "12 岁 · 第 3 阶",
              title: "熔岩收费站机器人赛跑",
              detail: "贪心计步机器人连踩 3 格高价熔岩，而 Dijkstra 优先队列绕开高代价格。",
              node: "BFS vs Dijkstra",
            },
            {
              age: "成人 · 第 4 阶",
              title: "(位置, 钥匙掩码) 状态图",
              detail: "拿到钥匙会改变可达性——只记 visited[node] 会误剪最优解，必须搜 (node, state)。",
              node: "(node, state)",
            },
          ],
        },
        counterexamples: {
          summary:
            "通过三个顺风顺水的测试证明不了规则正确。计算机科学的招牌动作，是亲手构造一个让看似聪明的规则当场翻车的小反例。",
          stages: [
            {
              age: "3 岁 · 第 1 阶",
              title: "考考家里的大人",
              detail: "偷偷挪动一把真勺子，或把勺子藏进毛巾底下，看爸妈能不能一眼找出来。",
              node: "挪 1 把小勺",
            },
            {
              age: "7 岁 · 第 2 阶",
              title: "第 0 格放上小岛",
              detail: "在岸边第一格摆上小岛，让大人“先铺一块板”的偷懒程序第一步就咚地卡住！",
              node: "第 0 格放岛",
            },
            {
              age: "12 岁 · 第 3 阶",
              title: "双杀机器人 (ARENA1-...)",
              detail: "绘制一串 5×5 或 7×7 挑战码，同时困住贪心机器人并让 BFS 支付 3 倍以上的熔岩过路费。",
              node: "ARENA1-地图码",
            },
            {
              age: "成人 · 第 4 阶",
              title: "最小化反例收缩器",
              detail: "把 50 步线上故障日志自动收缩成 3 步就能复现的最小证明。",
              node: "3 步最小反例",
            },
          ],
        },
      },
    },
  };

  const VALID_LANGS = ["en", "hi", "zh-Hans"];
  const VALID_THREADS = ["preconditions", "loops", "branching", "search", "counterexamples"];
  const STORAGE_KEY = "ftl.algo.lang";
  const STORAGE_KEY_V1 = "ftl.algo.lang.v1";
  const SVG_NS = "http://www.w3.org/2000/svg";

  function normalizeWingLang(raw) {
    if (!raw) return null;
    const lower = String(raw).trim().toLowerCase();
    if (lower === "en") return "en";
    if (lower === "hi") return "hi";
    if (lower === "zh" || lower === "zh-hans" || lower === "zh-cn") return "zh-Hans";
    return null;
  }

  function detectLang() {
    const fromHash = normalizeWingLang(location.hash.slice(1).split("/")[0]);
    if (fromHash) return fromHash;
    try {
      const savedV1 = normalizeWingLang(localStorage.getItem(STORAGE_KEY_V1));
      if (savedV1) return savedV1;
      const saved = normalizeWingLang(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (_) {}
    return "en";
  }

  let state = {
    lang: detectLang(),
    thread: "preconditions",
  };

  function el(id) {
    return document.getElementById(id);
  }

  function svgEl(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      node.setAttribute(k, String(v));
    }
    if (text != null) node.textContent = text;
    return node;
  }

  function renderRosettaSvg(stages) {
    const svg = el("rosettaSvg");
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const centers = [122, 354, 586, 818];
    const palettes = [
      { bg: "#fdf2d6", stroke: "#c85a32" },
      { bg: "#dff0ea", stroke: "#006558" },
      { bg: "#e3eff8", stroke: "#1c5f8a" },
      { bg: "#132d44", stroke: "#132d44", dark: true },
    ];

    svg.appendChild(
      svgEl("path", {
        d: "M122 66 H818",
        fill: "none",
        stroke: "#c85a32",
        "stroke-width": 4,
        "stroke-dasharray": "9 7",
        "stroke-linecap": "round",
      })
    );

    stages.forEach((st, idx) => {
      const cx = centers[idx];
      const pal = palettes[idx];
      const g = svgEl("g", {});
      g.appendChild(
        svgEl("rect", {
          x: cx - 104,
          y: 20,
          width: 208,
          height: 92,
          rx: 16,
          fill: pal.bg,
          stroke: pal.stroke,
          "stroke-width": 2.5,
        })
      );
      g.appendChild(
        svgEl(
          "text",
          {
            x: cx,
            y: 50,
            "text-anchor": "middle",
            fill: pal.dark ? "#ffce62" : "#395062",
            "font-family": "Plex, ui-monospace, monospace",
            "font-size": 12.5,
            "font-weight": 700,
          },
          st.age
        )
      );
      g.appendChild(
        svgEl(
          "text",
          {
            x: cx,
            y: 82,
            "text-anchor": "middle",
            fill: pal.dark ? "#fffaf1" : "#132d44",
            "font-family": "DM Sans, sans-serif",
            "font-size": 16,
            "font-weight": 700,
          },
          st.node
        )
      );
      svg.appendChild(g);
    });
  }

  function render() {
    const t = COPY[state.lang];
    const threadData = t.threads[state.thread];
    document.documentElement.lang = state.lang;

    el("skipLink").textContent = t.skip;
    el("backSchoolLink").textContent = t.backSchool;
    el("heroEyebrow").textContent = t.eyebrow;

    const h1 = el("heroTitle");
    while (h1.firstChild) h1.removeChild(h1.firstChild);
    h1.appendChild(document.createTextNode(t.titleLead));
    const em = document.createElement("em");
    em.textContent = t.titleEm;
    h1.appendChild(em);

    el("heroLead").textContent = t.lead;
    el("rosettaSlug").textContent = t.rosettaSlug;
    el("rosettaTitle").textContent = t.rosettaTitle;
    el("rosettaHint").textContent = t.rosettaHint;
    el("rosettaSummary").textContent = threadData.summary;

    for (const btn of document.querySelectorAll(".lang-btn")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === state.lang));
    }

    for (const tab of document.querySelectorAll(".thread-tab")) {
      const key = tab.dataset.thread;
      tab.setAttribute("aria-pressed", String(key === state.thread));
      const labelSpan = tab.querySelector(".tab-label");
      if (labelSpan && t.tabs[key]) labelSpan.textContent = t.tabs[key];
    }

    renderRosettaSvg(threadData.stages);

    const grid = el("rosettaGrid");
    while (grid.firstChild) grid.removeChild(grid.firstChild);
    threadData.stages.forEach((st, idx) => {
      const link = document.createElement("a");
      link.className = "rosetta-step";
      link.href = `${t.rungs[idx].href}#${state.lang}`;

      const ageSpan = document.createElement("span");
      ageSpan.className = "step-age";
      ageSpan.textContent = st.age;

      const strong = document.createElement("strong");
      strong.textContent = st.title;

      const detail = document.createElement("span");
      detail.className = "step-detail";
      detail.textContent = st.detail;

      link.append(ageSpan, strong, detail);
      grid.appendChild(link);
    });

    el("doorsSlug").textContent = t.doorsSlug;
    el("doorsTitle").textContent = t.doorsTitle;
    el("doorsSub").textContent = t.doorsSub;

    t.rungs.forEach((rung, idx) => {
      const n = idx + 1;
      el(`r${n}Age`).textContent = rung.age;
      el(`r${n}Status`).textContent = rung.status;
      el(`r${n}Title`).textContent = rung.title;
      el(`r${n}Desc`).textContent = rung.desc;

      const spot = el(`r${n}Thread`);
      while (spot.firstChild) spot.removeChild(spot.firstChild);
      const b = document.createElement("b");
      b.textContent = `${t.tabs[state.thread]}: `;
      spot.appendChild(b);
      spot.appendChild(document.createTextNode(threadData.stages[idx].title + " — " + threadData.stages[idx].detail));

      const cta = el(`r${n}Cta`);
      cta.textContent = rung.cta;
      cta.href = `${rung.href}#${state.lang}`;
    });

    el("cliSlug").textContent = t.cliSlug;
    el("cliTitle").textContent = t.cliTitle;
    el("cliDesc").textContent = t.cliDesc;
    el("cmdAlgoDesc").textContent = t.cmdAlgo;
    el("cmdKidsDesc").textContent = t.cmdKids;
    el("cmdRiverDesc").textContent = t.cmdRiver;
    el("cmdArenaDesc").textContent = t.cmdArena;
    if (el("cmdThinkingDesc")) el("cmdThinkingDesc").textContent = t.cmdThinking;
    el("footBack").textContent = t.footBack;
    el("footNote").textContent = t.footNote;
    el("footLibrary").textContent = t.footLib;
  }

  for (const btn of document.querySelectorAll(".lang-btn")) {
    btn.addEventListener("click", () => {
      const next = btn.dataset.lang;
      if (!VALID_LANGS.includes(next)) return;
      state.lang = next;
      try {
        localStorage.setItem(STORAGE_KEY, next);
        localStorage.setItem(STORAGE_KEY_V1, next);
      } catch (_) {}
      try {
        history.replaceState(null, "", `#${next}`);
      } catch (_) {}
      render();
    });
  }

  for (const tab of document.querySelectorAll(".thread-tab")) {
    tab.addEventListener("click", () => {
      const next = tab.dataset.thread;
      if (!VALID_THREADS.includes(next)) return;
      state.thread = next;
      render();
    });
  }

  render();
})();
