// Tokyo 2035 Shimokita-Neo Life-Sim Content & World Data

export const ITEMS = {
  matcha_latte: {
    id: 'matcha_latte',
    name: 'Solar Matcha Latte',
    icon: '🍵',
    price: 260,
    energy: 32,
    mood: 18,
    desc: 'Velvety Uji matcha steamed with oat-cloud foam at Kissa Usagi.'
  },
  sakura_onigiri: {
    id: 'sakura_onigiri',
    name: 'Sakura Salmon Onigiri',
    icon: '🍙',
    price: 180,
    energy: 26,
    mood: 10,
    desc: 'Warm rice triangle wrapped in crisp nori with pickled sakura.'
  },
  neo_ramen: {
    id: 'neo_ramen',
    name: 'Neo-Tonkotsu Ramen',
    icon: '🍜',
    price: 420,
    energy: 52,
    mood: 28,
    desc: 'Chef Taro’s rich 18-hour broth topped with bamboo shoots and soft egg.'
  },
  yuzu_soda: {
    id: 'yuzu_soda',
    name: 'Sparkling Yuzu 2035',
    icon: '🥫',
    price: 140,
    energy: 16,
    mood: 14,
    desc: 'Crisp citrus fizz from the glowing street vending machine.'
  },
  solar_cell: {
    id: 'solar_cell',
    name: 'Stray Solar Micro-Cell',
    icon: '🔋',
    price: 150,
    energy: 0,
    mood: 0,
    desc: 'A tiny glowing battery dropped by a neighborhood delivery drone.'
  },
  glow_yuzu: {
    id: 'glow_yuzu',
    name: 'Glow-Yuzu Fruit',
    icon: '🍋',
    price: 290,
    energy: 14,
    mood: 16,
    desc: 'Bio-luminescent citrus grown in Shimokita’s smart hydro-planters.'
  },
  cyber_berry: {
    id: 'cyber_berry',
    name: 'Neo-Strawberry',
    icon: '🍓',
    price: 340,
    energy: 18,
    mood: 22,
    desc: 'Sweet ruby-pink Tokyo 2035 hydro-berries loved by cats and rabbits alike.'
  },
  seed_pack: {
    id: 'seed_pack',
    name: 'Hydro-Seed Capsule',
    icon: '🌱',
    price: 90,
    energy: 0,
    mood: 0,
    desc: 'Plant in any empty Smart Planter in Sakura Plaza.'
  },
  gacha_daruma: {
    id: 'gacha_daruma',
    name: 'Holo-Daruma Charm',
    icon: '🎎',
    price: 200,
    energy: 0,
    mood: 12,
    desc: 'Collectible Shimokita 2035 gacha charm. Brings good luck!'
  },
  gacha_maneki: {
    id: 'gacha_maneki',
    name: 'Cyber Maneki-Neko',
    icon: '🐱',
    price: 200,
    energy: 0,
    mood: 15,
    desc: 'A tiny waving silver-cat figurine from the arcade gacha machine.'
  },
  warm_ramen_parcel: {
    id: 'warm_ramen_parcel',
    name: 'Insulated Ramen Box',
    icon: '📦',
    price: 0,
    energy: 0,
    mood: 0,
    desc: 'Steaming hot delivery from Taro’s Noodle Pod for Riku the Courier.'
  },
  cyber_tai: {
    id: 'cyber_tai',
    name: 'Tokyo Bay Cyber-Tai',
    icon: '🐟',
    price: 380,
    energy: 28,
    mood: 20,
    desc: 'Shimmering sea bream caught off Odaiba Pier. High value at Tsukiji & Kissa Usagi!'
  },
  golden_tuna: {
    id: 'golden_tuna',
    name: 'Tsukiji Golden Maguro',
    icon: '🐠',
    price: 680,
    energy: 40,
    mood: 30,
    desc: 'Legendary gleaming tuna of Tokyo Bay 2035. Chefs pay a fortune for it!'
  },
  retro_capsule: {
    id: 'retro_capsule',
    name: '2025 Time Capsule',
    icon: '🔮',
    price: 450,
    energy: 0,
    mood: 24,
    desc: 'A waterproof retro relic fished out near Rainbow Bridge.'
  },
  golden_neko_charm: {
    id: 'golden_neko_charm',
    name: 'Secret Maneki-Neko Coin',
    icon: '🪙',
    price: 320,
    energy: 0,
    mood: 18,
    desc: 'Lucky gold token tucked inside a hidden Shimokita-Tokyo Maneki-Neko statue.'
  },
  corn_potage: {
    id: 'corn_potage',
    name: 'Hot Corn Potage Can',
    icon: '🌽',
    price: 150,
    energy: 24,
    mood: 18,
    desc: 'Steaming sweet creamy corn soup in a steel can—the ultimate Tokyo vending machine classic!'
  },
  cyber_coffee: {
    id: 'cyber_coffee',
    name: 'Boss Neo-Black Coffee',
    icon: '☕',
    price: 150,
    energy: 30,
    mood: 10,
    desc: 'Crisp dark-roast Tokyo commuter coffee chilled to perfection.'
  },
  sakura_ramune: {
    id: 'sakura_ramune',
    name: 'Sakura Marble Ramune',
    icon: '🫧',
    price: 160,
    energy: 18,
    mood: 22,
    desc: 'Sparkling cherry-blossom soda sealed with a rattling glass marble.'
  },
  hot_hojicha: {
    id: 'hot_hojicha',
    name: 'Warm Roasted Hojicha',
    icon: '🫖',
    price: 140,
    energy: 20,
    mood: 16,
    desc: 'Toasty, soothing roasted green tea straight from the red あたたか〜い shelf.'
  }
};

export const NPC_PROFILES = [
  {
    id: 'mochi',
    name: 'Mochi',
    species: 'rabbit',
    speciesLabel: 'Lop-Eared Rabbit',
    role: 'Barista · Kissa Usagi 2035',
    favoriteItem: 'cyber_berry',
    homePos: { x: -8.5, z: -14.5 },
    patrolPoints: [
      { x: -10.5, z: -14.2 },
      { x: -6.2, z: -13.4 },
      { x: -8.2, z: -15.2 }
    ],
    appearance: {
      species: 'rabbit',
      furColor: '#f3e7d4',
      secondaryColor: '#e2cfb5',
      earStyle: 'lop',
      outfitColor: '#4c8b76',
      shirtColor: '#f8f2e7',
      pantsColor: '#48505c',
      eyeColor: '#4a3525'
    },
    greetings: [
      "Welcome to Shimokita-Neo, Sora! Nothing beats a quiet morning before the 9 AM maglev rush.",
      "My ears always perk up when I smell fresh matcha roasting. How's your silver coat holding up in this spring breeze?",
      "Ever since the 2030 Green-Neon Accord, the whole ward runs on rooftop solar. Even my espresso machine!"
    ],
    chatReplies: [
      {
        label: 'Ask about Tokyo 2035',
        reply: "Ten years ago this street was all tangled wires and noisy trucks. Now the maglev hums softly overhead and cats, dogs, and rabbits share the promenade like one big family."
      },
      {
        label: 'Compliment Kissa Usagi',
        reply: "Aw, thank you Sora! Come by anytime you're low on energy—my Solar Matcha Latte will have your tail swishing again."
      }
    ]
  },
  {
    id: 'kenji',
    name: 'Kenji',
    species: 'dog',
    speciesLabel: 'Shiba Inu',
    role: 'Tech Tinkerer · Shiba Electronics',
    favoriteItem: 'solar_cell',
    homePos: { x: 10.5, z: -14.5 },
    patrolPoints: [
      { x: 9.0, z: -14.2 },
      { x: 12.5, z: -13.6 },
      { x: 10.5, z: -15.2 }
    ],
    appearance: {
      species: 'dog',
      furColor: '#d98f46',
      secondaryColor: '#f8ecda',
      earStyle: 'shiba',
      outfitColor: '#d96834',
      shirtColor: '#2d3744',
      pantsColor: '#364152',
      eyeColor: '#2b2016',
      hasVisor: true
    },
    greetings: [
      "Yo Sora! Looking sharp in that tech-jacket. My delivery drone dropped a few solar cells around the plaza again—woof, typical Tuesday.",
      "If you find any glowing Stray Solar Micro-Cells on the ground, bring 'em to me! I'll pay top Neo-Yen.",
      "I'm tuning a new acoustic dampener for the maglev overpass. Quiet streets make happy ears!"
    ],
    chatReplies: [
      {
        label: 'Ask about his gadgets',
        reply: "Most folks in Shibuya chase flashy holograms, but here in Shimokita-Neo we build cozy tech: self-watering planters, warm pocket heaters, and polite little courier bots."
      },
      {
        label: 'Offer a paw with testing',
        reply: "Haha, I knew a silver tabby would have quick reflexes! Keep an eye out for shimmering micro-cells along the sidewalk."
      }
    ]
  },
  {
    id: 'hana',
    name: 'Hana',
    species: 'cat',
    speciesLabel: 'Calico Cat',
    role: 'Botanist · Sakura Hydro-Plaza',
    favoriteItem: 'glow_yuzu',
    homePos: { x: -1.5, z: -15.6 },
    patrolPoints: [
      { x: -3.5, z: -15.4 },
      { x: 2.2, z: -15.0 },
      { x: -0.6, z: -13.2 }
    ],
    appearance: {
      species: 'cat',
      furColor: '#f7f4ee',
      secondaryColor: '#de7d3a',
      patchColor: '#2d3138',
      pattern: 'calico',
      outfitColor: '#5c8454',
      shirtColor: '#f4e3be',
      pantsColor: '#486843',
      eyeColor: '#c9882c'
    },
    greetings: [
      "Mrrp! Oh, hello Sora! Have you seen the bio-sakura petals today? They shimmer softly once dusk settles in.",
      "Those four Smart Planters by the plaza are open for any neighbor to use. Plant a seed, water it, and watch Tokyo 2035 botany work its magic!",
      "A fellow cat who appreciates fresh citrus and sunlight—we're going to get along splendidly."
    ],
    chatReplies: [
      {
        label: 'Ask for gardening tips',
        reply: "Each hydro-planter speeds up growth using rainwater mist and gentle LED spectra. Just plant a Hydro-Seed, give it water, and harvest when the fruit glows!"
      },
      {
        label: 'Admire the cherry blossoms',
        reply: "The 2032 urban canopy project grafted bioluminescent algae harmlessly into the sakura bark. At night the whole plaza looks like a dream."
      }
    ]
  },
  {
    id: 'riku',
    name: 'Riku',
    species: 'rabbit',
    speciesLabel: 'Dutch Rabbit',
    role: 'Maglev Courier & Photographer',
    favoriteItem: 'yuzu_soda',
    homePos: { x: 4.5, z: -12.6 },
    patrolPoints: [
      { x: 2.0, z: -12.0 },
      { x: 8.5, z: -12.4 },
      { x: 4.5, z: -14.0 }
    ],
    appearance: {
      species: 'rabbit',
      furColor: '#f4f6f9',
      secondaryColor: '#4e5b6e',
      earStyle: 'tall',
      outfitColor: '#2f6ea8',
      shirtColor: '#eef3f8',
      pantsColor: '#2b3544',
      eyeColor: '#27303d'
    },
    greetings: [
      "Hey Sora! Catching the golden light? I'm documenting everyday life in Tokyo 2035 for a zine.",
      "Running parcels between Shinjuku and Shimokita keeps my legs in shape—two-legged stride beats hopping in a crowd!",
      "Man, I've been dashing since sunrise. I could totally demolish a bowl of Taro's ramen right now."
    ],
    chatReplies: [
      {
        label: 'Ask about his photo zine',
        reply: "I call it 'Paws on Concrete, Heads in the Clouds.' A silver tabby strolling under a maglev train—you're basically cover-model material, Sora."
      },
      {
        label: 'Ask about courier routes',
        reply: "If you ever want extra Neo-Yen, check the Job Terminal near the arcade or ask Taro if he has a warm parcel ready!"
      }
    ]
  },
  {
    id: 'taro',
    name: 'Taro',
    species: 'dog',
    speciesLabel: 'Golden Retriever',
    role: 'Chef · Noodle Pod 2035',
    favoriteItem: 'sakura_onigiri',
    homePos: { x: 17.5, z: -14.2 },
    patrolPoints: [
      { x: 16.0, z: -14.2 },
      { x: 19.2, z: -13.6 },
      { x: 17.5, z: -15.0 }
    ],
    appearance: {
      species: 'dog',
      furColor: '#e4b363',
      secondaryColor: '#f6dfaf',
      earStyle: 'floppy',
      outfitColor: '#2a3d59',
      shirtColor: '#f7f3eb',
      pantsColor: '#262f3b',
      eyeColor: '#3a291a',
      hasHeadband: true
    },
    greetings: [
      "Irasshaimase, Sora! Pull up a stool—the broth is simmering and the lanterns are warm.",
      "Nothing heals a tired pair of paws like Neo-Tonkotsu Ramen under the evening neon.",
      "Hey pal! Riku ordered a hot ramen parcel earlier, if you're heading back toward the plaza."
    ],
    chatReplies: [
      {
        label: 'Ask about Noodle Pod 2035',
        reply: "My grandfather ran a wooden yatai cart in 1995. I kept his recipe and upgraded the stall with induction burners and a floating hologram noren!"
      },
      {
        label: 'Ask about neighborhood stories',
        reply: "Stick around until sunset, Sora. When the streetlamps blink on and Yuki plays her synth-shamisen, Shimokita-Neo really comes alive."
      }
    ]
  },
  {
    id: 'yuki',
    name: 'Yuki',
    species: 'cat',
    speciesLabel: 'Tuxedo Cat',
    role: 'Synth-Musician · Canal Arcade',
    favoriteItem: 'matcha_latte',
    homePos: { x: -16.5, z: -14.2 },
    patrolPoints: [
      { x: -18.5, z: -14.0 },
      { x: -14.2, z: -13.4 },
      { x: -16.2, z: -15.0 }
    ],
    appearance: {
      species: 'cat',
      furColor: '#252a33',
      secondaryColor: '#f3f5f8',
      pattern: 'tuxedo',
      outfitColor: '#8d3b4c',
      shirtColor: '#efeae2',
      pantsColor: '#2c313a',
      eyeColor: '#e5b94c'
    },
    greetings: [
      "Ah, Sora—another night-owl feline. Listen closely and you can hear the maglev hum in D-minor.",
      "I blend vintage shamisen samples with 2035 solar-synth pads. Cozy beats for rainy Tokyo evenings.",
      "Your Room 203 loft is right next door, isn't it? Anytime you need to rest up for tomorrow, just head up your stairs."
    ],
    chatReplies: [
      {
        label: 'Talk about music',
        reply: "In 2035 everyone has neural playlists, so people actually crave live, slightly imperfect street melodies again."
      },
      {
        label: 'Share a quiet moment',
        reply: "*Yuki nods with a gentle purr.* That's the secret of Shimokita—no need to rush."
      }
    ]
  }
];

export const INITIAL_QUESTS = [
  {
    id: 'q_meet_neighbors',
    title: 'Hello, Shimokita-Neo!',
    desc: 'Introduce yourself to 3 neighbors (cats, dogs, or rabbits) along the promenade.',
    target: 3,
    progress: 0,
    rewardYen: 300,
    completed: false
  },
  {
    id: 'q_solar_cells',
    title: 'Kenji’s Stray Solar Cells',
    desc: 'Collect 3 shimmering Solar Micro-Cells from the street and deliver them to Kenji at Shiba Electronics.',
    target: 3,
    progress: 0,
    rewardYen: 450,
    completed: false
  },
  {
    id: 'q_hydro_harvest',
    title: 'Urban Hydro-Gardener',
    desc: 'Plant, water, and harvest 1 glowing fruit from the Smart Planters in Sakura Hydro-Plaza.',
    target: 1,
    progress: 0,
    rewardYen: 350,
    completed: false
  },
  {
    id: 'q_ramen_delivery',
    title: 'Hot Ramen Express',
    desc: 'Pick up Riku’s Insulated Ramen Box from Chef Taro at Noodle Pod 2035 and deliver it to Riku.',
    target: 1,
    progress: 0,
    rewardYen: 400,
    completed: false
  }
];

// 320m x 80m = 25,600 m² walkable area (>100x the original 222 m² street!)
export const WORLD_BOUNDS = {
  minX: -160,
  maxX: 160,
  minZ: -36,
  maxZ: 44
};

export const DISTRICTS = [
  {
    id: 'shinjuku_meiji',
    code: 'NW',
    name: 'Shinjuku & Meiji Shrine',
    desc: 'Tocho twin towers, Meiji-Jingu torii forest & neon Shinjuku alleys.',
    bounds: { x0: -160, x1: -54, z0: -36, z1: -10 },
    spawn: { x: -105, z: -20 },
    color: '#6b9468'
  },
  {
    id: 'shimokita_core',
    code: 'N',
    name: 'Shimokitazawa & Yamanote',
    desc: "Sora's Loft, Kissa Usagi, Sakura Hydro-Plaza, Shiba Tech & Noodle Pod.",
    bounds: { x0: -54, x1: 54, z0: -36, z1: -10 },
    spawn: { x: -6, z: -14 },
    color: '#2d8d81'
  },
  {
    id: 'asakusa_skytree',
    code: 'NE',
    name: 'Asakusa & Tokyo Skytree',
    desc: 'Kaminarimon giant lantern gate, Nakamise stalls & Tokyo Skytree.',
    bounds: { x0: 54, x1: 160, z0: -36, z1: -10 },
    spawn: { x: 105, z: -20 },
    color: '#3f76b3'
  },
  {
    id: 'nakameguro',
    code: 'W',
    name: 'Nakameguro River',
    desc: 'Iconic sakura-lined Meguro River, crimson bridges & riverside cafes.',
    bounds: { x0: -160, x1: -54, z0: -10, z1: 18 },
    spawn: { x: -105, z: 4 },
    color: '#4c99a8'
  },
  {
    id: 'shibuya_scramble',
    code: 'CENTER',
    name: 'Shibuya Scramble Crossing',
    desc: 'Diagonal Scramble crosswalk, Hachiko statue, giant LED screens & Koban.',
    bounds: { x0: -54, x1: 54, z0: -10, z1: 18 },
    spawn: { x: 0, z: 4 },
    color: '#d96b7e'
  },
  {
    id: 'akihabara_ginza',
    code: 'E',
    name: 'Akihabara Electric Town',
    desc: 'Retro-tech arcades, 24h Konbini, gacha towers & Ginza solar avenue.',
    bounds: { x0: 54, x1: 160, z0: -10, z1: 18 },
    spawn: { x: 105, z: 4 },
    color: '#d4882e'
  },
  {
    id: 'shiba_tokyo_tower',
    code: 'SW',
    name: 'Shiba Park & Tokyo Tower',
    desc: 'Red-and-white Tokyo Tower, glass hydro-domes & 6 Smart Planters.',
    bounds: { x0: -160, x1: -54, z0: 18, z1: 44 },
    spawn: { x: -105, z: 30 },
    color: '#c94c4c'
  },
  {
    id: 'odaiba_bay',
    code: 'S',
    name: 'Odaiba & Rainbow Bridge',
    desc: 'Tokyo Bay boardwalk, Rainbow Bridge suspension span & harbor piers.',
    bounds: { x0: -54, x1: 54, z0: 18, z1: 44 },
    spawn: { x: 0, z: 31 },
    color: '#3c7ea6'
  },
  {
    id: 'tsukiji_market',
    code: 'SE',
    name: 'Tsukiji Outer Market',
    desc: 'Lantern-lit seafood & ramen stalls, konbini & waterfront gacha plaza.',
    bounds: { x0: 54, x1: 160, z0: 18, z1: 44 },
    spawn: { x: 105, z: 30 },
    color: '#b84955'
  }
];

export const TOWNSFOLK_PROFILES = [
  { name: 'Kuro', species: 'cat', label: 'Black Cat', x: -118, z: -22, fur: '#262b33', sec: '#404854', outfit: '#8b4c5e', line: 'Meiji-Jingu forest stays ten degrees cooler even right next to Shinjuku!' },
  { name: 'Biscuit', species: 'dog', label: 'Corgi', x: -86, z: -18, fur: '#df994b', sec: '#faf1e2', outfit: '#3d7c6e', line: 'Look up at the Tocho twin towers—the Shinjuku skyline never gets old!' },
  { name: 'Peko', species: 'rabbit', label: 'Snow Rabbit', x: -125, z: 4, fur: '#f4f6f8', sec: '#e5ebf0', outfit: '#d87a8c', line: 'Nakameguro River during sakura season is pure Tokyo magic.' },
  { name: 'Goro', species: 'dog', label: 'Akita Inu', x: -82, z: 14, fur: '#c9a072', sec: '#f4ead8', outfit: '#394f6b', line: 'I love crossing the red bridges over Meguro River with a hot coffee.' },
  { name: 'Mikan', species: 'cat', label: 'Orange Tabby', x: -115, z: 28, fur: '#e89444', sec: '#f9e3c6', outfit: '#548252', line: 'Gardening right beneath Tokyo Tower in Shiba Park is the best view in the city!' },
  { name: 'Clover', species: 'rabbit', label: 'Lop Rabbit', x: -80, z: 32, fur: '#d4c3b2', sec: '#f2e8dc', outfit: '#7c5d99', earStyle: 'lop', line: 'Wait until nightfall—Tokyo Tower glows warm orange-red over the whole park.' },
  { name: 'Ren', species: 'cat', label: 'Siamese Cat', x: 85, z: -22, fur: '#e7dac6', sec: '#574a42', outfit: '#2b6cb0', line: 'Did you walk under the giant Kaminarimon lantern in Asakusa yet?' },
  { name: 'Pochi', species: 'dog', label: 'Spotted Pup', x: 122, z: -18, fur: '#f2f0eb', sec: '#353c45', outfit: '#d46835', line: 'Tokyo Skytree is 634 meters tall—you can spot it from anywhere in Sumida!' },
  { name: 'Anzu', species: 'rabbit', label: 'Cinnamon Rabbit', x: 88, z: 4, fur: '#c8835e', sec: '#f3dec9', outfit: '#378274', earStyle: 'tall', line: 'Akihabara Electric Town has the best retro-tech and gacha arcades in 2035.' },
  { name: 'Leo', species: 'cat', label: 'Ginger Cat', x: 128, z: 8, fur: '#de833b', sec: '#f7e5ce', outfit: '#3e4c5e', line: 'Just grabbed a late-night onigiri from Neko-Mart 24H Konbini!' },
  { name: 'Hachi', species: 'dog', label: 'Shiba Inu', x: -24, z: 32, fur: '#d98f46', sec: '#f8ecda', outfit: '#2f5d8c', earStyle: 'shiba', line: 'Look out across Tokyo Bay—Rainbow Bridge connects Odaiba right to Minato!' },
  { name: 'Saki', species: 'rabbit', label: 'Dutch Rabbit', x: 26, z: 32, fur: '#f4f6f9', sec: '#5a6678', outfit: '#d66f80', earStyle: 'tall', line: 'The Odaiba sea breeze feels amazing after crossing Shibuya Scramble.' },
  { name: 'Momo', species: 'cat', label: 'Cream Cat', x: 86, z: 28, fur: '#f3dfbe', sec: '#fff7e8', outfit: '#b8424d', line: 'Tsukiji Outer Market has the freshest tamagoyaki and ramen in Tokyo!' },
  { name: 'Kuma', species: 'dog', label: 'Fluffy Retriever', x: 124, z: 32, fur: '#c99352', sec: '#ebd2a7', outfit: '#2c4a52', earStyle: 'floppy', line: 'Every lantern at Tsukiji lights up at dusk—bring an empty stomach!' },
  { name: 'Nori', species: 'cat', label: 'Tuxedo Cat', x: -12, z: 12, fur: '#262b33', sec: '#f3f5f8', outfit: '#2a8c80', line: 'Meet me by the Hachiko statue at Shibuya Scramble! Classic Tokyo meeting spot.' },
  { name: 'Yuzu', species: 'rabbit', label: 'Golden Rabbit', x: 14, z: 12, fur: '#ebca88', sec: '#fbf1d9', outfit: '#4b7fa8', earStyle: 'tall', line: 'Watch the green JR Yamanote Line train glide over Shimokitazawa!' },
  { name: 'Bento', species: 'dog', label: 'Shiba Inu', x: -42, z: -4, fur: '#d48742', sec: '#f8ecda', outfit: '#687f47', earStyle: 'shiba', line: 'Even in 2035, Shibuya Scramble Crossing is the heartbeat of Tokyo!' },
  { name: 'Sora-fan', species: 'cat', label: 'Grey Cat', x: 42, z: -4, fur: '#9ba6b2', sec: '#eef2f5', outfit: '#a65363', line: 'Whoa, cool silver tabby stripes! Press M to ride the Yamanote / Maglev anywhere in Tokyo.' }
];

