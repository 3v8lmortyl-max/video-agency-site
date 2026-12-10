/*
  EDIT THIS FILE to change the brand, prices and the reels on the site.

  New reel: run tools/prepare-reels.ps1 on the finished video (it lands in assets/reels),
  then add an entry under `reels` below with the src / poster / len lines it prints.
*/
window.SITE = {
  // Set to false when the real name, prices and client messages are in.
  demo: true,

  brand: {
    name: 'Cutwork',
    email: 'hello@cutwork.studio',
    whatsapp: '',        // e.g. '+91 98xxx xxxxx'. Empty: WhatsApp buttons scroll to the form.
    formEndpoint: ''     // e.g. a Formspree URL. Empty: the form only shows a confirmation.
  },

  // Prices in both currencies. The site picks INR for visitors in India, USD for everyone else.
  test: { inr: 999, usd: 19 },
  plans: [
    {
      id: 'starter', name: 'Starter', for: 'Creators posting two or three times a week',
      inr: 14999, usd: 249,
      items: [
        '8 short-form edits a month, up to 60 s',
        'First cut in 48 hours',
        '2 revision rounds per edit',
        'Captions, sound design, music and colour',
        'Exports for Reels, Shorts and TikTok',
        'Shared Drive folder and a WhatsApp group'
      ]
    },
    {
      id: 'growth', name: 'Growth', for: 'Creators and brands posting most days', pick: true,
      inr: 32999, usd: 549,
      items: [
        '16 short-form edits a month, up to 90 s',
        '2 YouTube edits a month, up to 12 min',
        'First cut in 48 hours on reels, 4 days on YouTube',
        '2 revision rounds per edit',
        'Hook rewrites on every reel',
        'One editor who learns your style'
      ]
    },
    {
      id: 'scale', name: 'Scale', for: 'Brands and agencies with a content calendar',
      inr: 59999, usd: 999,
      items: [
        '30 short-form edits a month, up to 90 s',
        '4 YouTube edits a month, up to 20 min',
        '4 thumbnails a month',
        'First cut in 24 hours on reels',
        '3 revision rounds per edit',
        'Lead editor, motion designer and a weekly call'
      ]
    }
  ],

  // The reel in the editor at the top of the page. Every number below was measured from this
  // file: cut points from scene detection, the waveform from its audio. 25 fps.
  hero: {
    src: 'assets/reels/amicus-metabolic-reset.mp4',
    poster: 'assets/reels/amicus-metabolic-reset.jpg',
    name: 'amicus_metabolic_reset',
    dur: 92.36, fps: 25,
    // [start, end, track, label]. v1 = the doctor on camera, v2 = cutaways, animation and graphics.
    shots: [
      [0, 4.76, 'v1', 'hook'], [4.76, 11.2, 'v1'], [11.2, 17.2, 'v1'],
      [17.2, 20.28, 'v2', '3D gut'], [20.28, 25.28, 'v2', '3D cells'],
      [25.28, 38.64, 'v1'],
      [38.64, 40.56, 'v2', '3D'], [40.56, 41.52, 'v2'], [41.52, 44.76, 'v2', 'stock'],
      [44.76, 46.76, 'v1'],
      [46.76, 52.72, 'v2', 'surgery'],
      [52.72, 73.32, 'v1'],
      [73.32, 73.96, 'v2'], [73.96, 75.84, 'v2'], [75.84, 77.8, 'v2'], [77.8, 78.52, 'v2'],
      [78.52, 80.28, 'v2'], [80.28, 80.84, 'v2'], [80.84, 81.8, 'v2'],
      [81.8, 84.44, 'v1'],
      [84.44, 87.6, 'v2', 'logo'], [87.6, 92.36, 'v2', 'end card']
    ],
    titles: [[0, 4.76, 'title hook'], [4.76, 84.44, 'serif captions']],
    // Audio level every 0.25 s, a = silent to u = loudest.
    peaks: 'tqmomppkmkpsooqkpnnsrppnmurqonmmlnnplsrronmjjqpnsqoppqpnnpnknjpopnjhisrqomploponnlpnsqojtrmqqqqinqpmkpqsqpplpkljqrnpmomlonmmlpspqokpojqqqnpqkhhrqsoqrrnnlngprooiprqpqgrppponqoommmppqomolhhtojmnhqqnmsqrqmpnqolppqnqqqojqtompqpoppqpppnmkpnmqqmiprqqoqprjsponpmrqqponnnnkhprqpqspuqpqknimpnlnpkrnqqqjirqrqqnomlsoopjqpnmomongqprnmnmolnrrpommmklnjknnmlnnmmmmmmmllmmmonllklkkjjjjk',
    edl: [
      [0, 'V1', 'Cold open on the strongest line, full frame, with a title hook'],
      [4.76, 'V1', 'Doctor shrinks into a framed card, serif captions above'],
      [11.2, 'V1', 'Jump cut tightens the delivery'],
      [17.2, 'V2', '3D animation of the gut on "biological set point"'],
      [20.28, 'V2', '3D cells under "hormones like ghrelin"'],
      [25.28, 'V1', 'Back to the doctor for the main argument'],
      [38.64, 'V2', '3D pancreas on "Type 2 diabetes"'],
      [40.56, 'V2', 'Airway animation, then stock, for "sleep apnea"'],
      [44.76, 'V1', 'Doctor picks the thread back up'],
      [46.76, 'V2', 'Robotic surgery footage on "high-definition 3D view"'],
      [52.72, 'V1', 'Twenty seconds on camera for the procedure itself'],
      [73.32, 'V2', 'Seven-shot stock montage under the call to action'],
      [81.8, 'V1', 'Back to the doctor to land the last line'],
      [84.44, 'V2', '3D logo sting'],
      [87.6, 'V2', 'End card with both clinic locations']
    ]
  },

  // The reels in "The work". Clicking one plays it with sound.
  reels: [
    { title: 'Robotic bariatric surgery, a metabolic reset', client: 'Amicus Speciality Clinics', kind: 'Doctor explainer',
      src: 'assets/reels/amicus-metabolic-reset.mp4', poster: 'assets/reels/amicus-metabolic-reset.jpg', len: '1:32',
      did: ['Title hook', 'Framed layout', 'Serif captions', '3D medical animation', 'Surgery footage', 'Stock montage', 'Logo sting and end card'] },
    { title: 'Hair loss after bariatric surgery', client: 'Amicus Speciality Clinics', kind: 'Doctor explainer',
      src: 'assets/reels/amicus-hair-loss.mp4', poster: 'assets/reels/amicus-hair-loss.jpg', len: '1:12',
      did: ['Name and credentials card', 'Framed layout', 'Serif captions', 'Stock B-roll', '3D medical animation', 'Logo outro'] },
    { title: 'Fever cases on the rise in Hyderabad', client: 'AVS Hospitals', kind: 'Doctor explainer',
      src: 'assets/reels/avs-fever-season.mp4', poster: 'assets/reels/avs-fever-season.jpg', len: '1:13',
      did: ['Word-by-word captions', 'Keyword pop-ups', 'Stock B-roll', 'Animated logo outro'] }
  ]
};
