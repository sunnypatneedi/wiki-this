// Truffle topic for wiki-this. Every definition is written in our own words from the public
// sources listed on each article page (Wikipedia, INRAE, Nature, press reports).
// The two "sources" are learning tracks, not publishers: Core 20% is the short path that
// covers most of the topic, Deep dive is everything past it. The filter lives in ?src=.
window.WIKI = {
  title: "Truffle Wiki",
  sources: [
    { id: "core", name: "Core 20%" },
    { id: "deep", name: "Deep dive" }
  ],
  sections: [
    { id: "biology", name: "Biology" },
    { id: "species", name: "Species" },
    { id: "hunting", name: "Hunting" },
    { id: "farming", name: "Farming and market" },
    { id: "kitchen", name: "Kitchen and fraud" }
  ],
  articles: {
    index: "Truffles in 8 ideas",
    biology: "How a truffle lives",
    species: "The species that matter",
    hunting: "Finding truffles",
    farming: "Farming and the market",
    kitchen: "Kitchen and fraud"
  },
  terms: []
};
(function () {
  // [id, name, section, track, definition, related[], used[]]
  const T = [
    ["truffle", "Truffle", "biology", "core", "The underground fruiting body of certain fungi, mainly the genus Tuber. It is the part we eat; the living fungus is a web of threads around tree roots.", ["fruiting-body", "mycelium", "tuber"], ["index", "biology"]],
    ["fruiting-body", "Fruiting body", "biology", "core", "The spore-making structure a fungus grows when it reproduces. A mushroom is one above ground; a truffle is one that stays buried.", ["truffle", "spore"], ["biology"]],
    ["mycelium", "Mycelium", "biology", "core", "The fungus itself: a mass of thin threads (hyphae) in the soil that feeds, grows and links up with tree roots for years.", ["ectomycorrhiza", "truffle"], ["biology", "farming"]],
    ["ectomycorrhiza", "Ectomycorrhiza", "biology", "core", "A partnership where fungal threads sheath a tree's fine root tips. The tree supplies sugars; the fungus brings back water and minerals from the soil.", ["mycelium", "host-tree"], ["index", "biology", "farming"]],
    ["host-tree", "Host tree", "biology", "core", "The tree a truffle fungus partners with. Black truffles favour oaks and hazel; white truffles mostly oaks, then poplars and willows.", ["ectomycorrhiza", "truffiere"], ["biology", "species", "farming"]],
    ["spore", "Spore", "biology", "core", "The fungus's seed. Truffle spores sit inside the buried body, so wind and water cannot carry them away.", ["mycophagy", "fruiting-body"], ["biology"]],
    ["mycophagy", "Mycophagy", "biology", "core", "Animals eating fungi. Truffles depend on it: an animal smells one, digs it up, eats it and leaves the spores somewhere new.", ["spore", "dimethyl-sulfide"], ["index", "biology", "hunting"]],
    ["ascomycete", "Ascomycete", "biology", "deep", "The large group of fungi that make spores in tiny sacs called asci. True truffles belong here, in the order Pezizales.", ["tuber", "truffle"], ["biology"]],
    ["mating-type", "Mating type", "biology", "deep", "Black truffles need two partners of different mating types to make a truffle. Growers now check that neighbouring trees carry both types.", ["heterothallic", "mycorrhized-seedling"], ["biology", "farming"]],
    ["heterothallic", "Heterothallic", "biology", "deep", "A fungus that cannot fertilise itself. Until 2010 truffles were thought self-fertile; the black truffle turned out to be heterothallic.", ["mating-type"], ["biology"]],
    ["brule", "Brûlé", "biology", "deep", "The bare, burnt-looking patch around a black truffle tree, where the fungus attacks the roots of other plants. A visible sign the fungus is active.", ["host-tree", "truffiere"], ["biology", "hunting"]],
    ["genome", "Black truffle genome", "biology", "deep", "Sequenced in 2010: about 125 million base pairs, 58% of it repeat elements, with only about 7,500 protein-coding genes.", ["tuber-melanosporum", "mating-type"], ["biology"]],
    ["tuber", "Tuber", "species", "core", "The genus of the true truffles, with roughly 180 to 200 species. Only a handful are valued in the kitchen.", ["tuber-melanosporum", "tuber-magnatum", "tuber-aestivum"], ["index", "species"]],
    ["tuber-melanosporum", "Périgord black truffle", "species", "core", "Tuber melanosporum, the winter black truffle. Harvested November to March; dark marbled flesh; can be farmed.", ["tuber", "tuber-indicum", "truffiere"], ["index", "species", "farming", "kitchen"]],
    ["tuber-magnatum", "Alba white truffle", "species", "core", "Tuber magnatum, the autumn white truffle of Italy and the most expensive. Wild almost everywhere; the first farmed harvest came in France in 2019.", ["tuber", "alba-auction"], ["index", "species", "farming", "kitchen"]],
    ["tuber-aestivum", "Summer and Burgundy truffle", "species", "core", "Tuber aestivum. Picked in summer it is the milder summer truffle; picked in autumn it is sold as Burgundy truffle. DNA work in 2004 showed they are one species.", ["tuber"], ["species"]],
    ["tuber-indicum", "Chinese truffle", "species", "deep", "Tuber indicum, a cheaper Asian truffle that looks nearly identical to the Périgord black and is often passed off as it. Also invasive in some Italian plantations.", ["tuber-melanosporum", "truffle-fraud"], ["species", "kitchen"]],
    ["desert-truffle", "Desert truffle", "species", "deep", "Truffle-like fungi of other genera, such as Terfezia and Tirmania, eaten across North Africa and the Middle East.", ["truffle"], ["species"]],
    ["dimethyl-sulfide", "Dimethyl sulfide", "hunting", "core", "A sulfur compound in truffle aroma. It is the signal that draws dogs, pigs and truffle flies to a ripe truffle.", ["mycophagy", "truffle-dog", "truffle-fly"], ["index", "hunting"]],
    ["truffle-dog", "Truffle dog", "hunting", "core", "The modern way to hunt. Dogs are trained to point or scratch at the spot, and unlike pigs they do not want to eat the find.", ["lagotto", "truffle-hog"], ["index", "hunting"]],
    ["truffle-hog", "Truffle hog", "hunting", "deep", "Pigs find truffles untrained but tend to eat them and dig up the ground. Italy banned hunting with pigs in 1985.", ["truffle-dog", "androstenol"], ["hunting"]],
    ["lagotto", "Lagotto Romagnolo", "hunting", "deep", "An Italian dog breed known for truffle work. A fully trained dog can cost thousands.", ["truffle-dog"], ["hunting"]],
    ["androstenol", "Androstenol", "hunting", "deep", "A pig pheromone long said to explain why sows love truffles. Later work points to dimethyl sulfide instead, so treat the pheromone story as a myth.", ["truffle-hog", "dimethyl-sulfide"], ["hunting"]],
    ["truffle-fly", "Truffle fly", "hunting", "deep", "Suillia flies smell ripe truffles and lay eggs on the soil above. Hunters watch for them hovering at ground level.", ["dimethyl-sulfide"], ["hunting"]],
    ["truffiere", "Truffière", "farming", "core", "A truffle orchard: host trees planted on suitable chalky ground, then tended for years before the first harvest.", ["mycorrhized-seedling", "host-tree"], ["index", "farming"]],
    ["mycorrhized-seedling", "Mycorrhized seedling", "farming", "core", "A young tree whose roots were inoculated with truffle fungus in a nursery. Developed in France and Italy around 1970 and the base of modern farming.", ["truffiere", "ectomycorrhiza"], ["index", "farming"]],
    ["talon", "Joseph Talon", "farming", "deep", "A farmer in Apt, Provence, who in 1808 planted seedlings from oaks known to give truffles, often credited as the start of truffle farming.", ["truffiere"], ["farming"]],
    ["sarrion", "Sarrión", "farming", "deep", "A town in Teruel, Spain, at the heart of the world's largest black truffle region: about 80% of Spain's crop from some 8,000 hectares.", ["truffiere", "tuber-melanosporum"], ["farming"]],
    ["alba-auction", "Alba truffle auction", "farming", "deep", "The yearly charity auction of white truffles near Alba, Piedmont. In 2021 a single 830 g truffle sold for €103,000.", ["tuber-magnatum"], ["farming"]],
    ["truffle-oil", "Truffle oil", "kitchen", "core", "An oil flavoured to smell of truffle. Nearly all of it uses one synthetic compound, not truffles.", ["dithiapentane", "truffle-fraud"], ["index", "kitchen"]],
    ["dithiapentane", "2,4-Dithiapentane", "kitchen", "core", "A simple sulfur molecule found in real truffles, white ones most of all, and made in factories to flavour truffle oil.", ["truffle-oil", "dimethyl-sulfide"], ["index", "kitchen"]],
    ["shaving", "Shaving", "kitchen", "core", "Slicing a truffle paper-thin over a finished dish so its aroma reaches you at once. The classic way to serve white truffle, raw.", ["tuber-magnatum"], ["kitchen"]],
    ["truffle-fraud", "Truffle fraud", "kitchen", "deep", "Selling a cheaper species as a dear one, most often Chinese truffle as Périgord black. A DNA test can tell them apart.", ["tuber-indicum", "truffle-oil"], ["kitchen"]]
  ];
  const W = window.WIKI;
  W.byId = {};
  T.forEach(([id, name, sec, track, def, related, used]) => {
    W.terms.push([id, name, sec]);
    W.byId[id] = { id, name, sec, src: [track], related, used, defs: { [track]: def } };
  });
})();
