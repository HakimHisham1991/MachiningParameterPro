const $ = (id) => document.getElementById(id);
const MIN_CLAMP = 20; /* mm of tool that must stay clamped inside the arbor or extension */

/* ---------- TOOL CATALOG ---------- */
const TOOLS = [{
  code: "JS720120D2R050.0Z6-HXT",
  type: "Endmill",
  family: "Seco JS720 / HXT",
  D: 12, R: .5, z: 6, apmxs: 30, oal: 83, p: 40, dap: 13, dae: 5,
  sets: [{
    material: "S12 Titanium, medium alloyed, (α+β)",
    op: "Side milling",
    coolant: "Emulsion",
    /* Vc max = kr(ae/D) * gf(fz/fzmax) * vap(ap). kr, vap: log interpolation, gf: linear */
    kr: [[.001, 2.14], [.00417, 1.65], [.00833, 1.43], [.0208, 1.188], [.0417, 1.093], [.0625, 1.039], [.0833, 1], [.1, .981], [.12, .9575], [.1667, .907], [.25, .857], [.3333, .817], [.4167, .782], [.5, .751]],
    gf: [[.0387, 152], [.073, 155], [.146, 152], [.219, 147], [.292, 143], [.365, 139], [.438, 135], [.511, 132], [.584, 129], [.657, 126], [.73, 123], [.803, 121], [.876, 119], [.949, 117], [1, 115]],
    /* Vc factor vs ap (mm), linear */
    vap: [[.0012, 1.45], [.005, 1.522], [.01, 1.516], [.02, 1.488], [.05, 1.418], [.1, 1.358], [.25, 1.259], [.5, 1.18], [1, 1.13], [2, 1.078], [4, 1.032], [6, 1.017], [8, 1.009], [10, 1.005], [13, 1], [14, .9989], [25, .9926], [29.5, .99]],
    /* chip thickness limits vs ae/D */
    hmax: [[.0208, .0797], [.0417, .0771], [.0625, .0765], [.0833, .0757], [.1667, .0753], [.25, .0752], [.5, .0752]],
    hmin: [[.0208, .00309], [.0417, .00297], [.0625, .00294], [.0833, .00293], [.1667, .0029], [.5, .0029]],
    /* hm window factor vs ap (mm), linear */
    fap: [[.5, 1.406], [1, 1.117], [2, 1.03], [4, 1.005], [6, 1.003], [8, 1.001], [10, 1]],
    /* max ae as fraction of D vs ap (mm), linear */
    aemax: [[14, .5], [16, .4208], [18, .3075], [20, .24], [22, .1867], [25, .12], [27, .0818], [29.5, .0382]],
    vminR: .6, recR: .8, frecR: .77, fzhi: .312, fzlo: .012,
    tests: [
      [13, 5, .06, 75], [13, 4, .06, 80], [13, 3, .065, 85], [13, 2, .08, 90], [13, 1, .11, 95], [13, .75, .12, 100], [13, .5, .15, 105], [13, .25, .22, 115], [13, 6, .06, 75],
      [10, 5, .06, 75], [6, 5, .06, 75], [4, 5, .06, 80], [2, 5, .06, 80], [1, 5, .065, 85], [.5, 5, .085, 90], [2, 3, .07, 90], [1, 1, .12, 110], [14, 5, .06, 75],
      [16, 4, .06, 80], [18, 3, .065, 85], [20, 2.5, .07, 85], [22, 1.8, .08, 90], [25, 1.25, .095, 95], [25, 1.44, .09, 95], [25, 1, .11, 95], [25, .5, .15, 105], [27, .8, .12, 100], [29.5, .36, .18, 110],
      [13, .8, .12, 100], [13, .85, .11, 100], [13, .9, .11, 100], [13, .95, .11, 100], [13, 1.05, .1, 100], [13, 1.1, .1, 95], [13, 1.15, .1, 95], [13, 1.2, .095, 95],
      [13, .012, .24, 210], [13, .05, .24, 160], [13, .1, .24, 140], [.0012, 5, .085, 110], [.05, 5, .085, 110], [.25, 5, .085, 95], [.005, 5, .085, 115], [.01, 5, .085, 115], [.02, 5, .085, 115], [.1, 5, .085, 105],
      [.01, 5, .04, 115, 1], [.01, 5, .1, 115, 1]
    ],
    ftests: [
      [13, 1, .0053, 152], [13, 1, .01, 155], [13, 1, .02, 152], [13, 1, .03, 147], [13, 1, .04, 143], [13, 1, .05, 139], [13, 1, .06, 135], [13, 1, .07, 132], [13, 1, .08, 129], [13, 1, .09, 126], [13, 1, .1, 123], [13, 1, .11, 121], [13, 1, .12, 119], [13, 1, .13, 117], [13, 1, .137, 115],
      [13, 5, .02, 114], [13, 5, .04, 103], [13, 5, .06, 95], [13, 5, .075, 90.3], [25, 1.44, .00449, 144], [5, 1, .02, 155], [5, 1, .05, 142], [5, 1, .0852, 131],
      [13, .25, .02, 185], [13, .25, .1, 165], [13, .25, .279, 137], [13, .012, .24, 260], [13, .05, .24, 200], [13, .1, .24, 174],
      [.0012, 5, .085, 137], [.05, 5, .085, 134], [.25, 5, .085, 119], [.005, 5, .0855, 144], [.01, 5, .0855, 143], [.02, 5, .0855, 140], [.1, 5, .0855, 128], [.01, 5, .04, 143], [.01, 5, .1, 142]
    ]
  }]
}];

/* Provisional tool: Ø10 derived from the Ø12 data by scaling, one verified Seco point (ap 11, ae 4) */
(function () {
  const b = TOOLS[0], s = b.sets[0], sc = (tb, f) => tb.map(([x, y]) => [x, y * f]);
  TOOLS.push({
    code: "JS720100D2R050.0Z6-HXT",
    type: b.type,
    family: b.family,
    D: 10, R: .5, z: 6, apmxs: 26, oal: 72, p: 30, dap: 11, dae: 4,
    sets: [Object.assign({}, s, {
      gf: s.gf.map(([x, y]) => x <= .365 ? [x, y * .992] : x >= 1 ? [x, 115.5] : [x, y]),
      sg0: .02, sga: .67, sgb: .67,
      vap: [[.001, 1.355], [.005, 1.453], [.01, 1.455], [.02, 1.436], [.05, 1.386], [.1, 1.333], [.25, 1.25], [.5, 1.18], [1, 1.1325]].concat(s.vap.filter(q => q[0] > 1)),
      kr: [[.001, 2.163], [.005, 1.631], [.01, 1.4146], [.025, 1.2067]].concat(sc(s.kr.filter(q => q[0] > .03), 1.0365)),
      frecR: .77,
      hmax: sc(s.hmax, .8456),
      hmin: sc(s.hmin, .8456),
      aemax: [[12, .5], [14, .369], [16, .274], [18, .208], [20, .155], [22, .108], [24, .0676], [25.5, .0391]],
      fap: s.fap.map(([x, y]) => x <= .5 ? [x, 1.4146] : [x, y]),
      fzhi: .26, fzlo: .01,
      tests: [
        [11, 4, .05, 80], [11, .25, .16, 120], [11, 2.5, .055, 85], [11, 5, .048, 75], [11, .01, .2, 210], [11, .05, .2, 160], [11, .1, .2, 140], [11, .5, .11, 110], [11, .75, .095, 105], [11, 1.5, .07, 95], [11, 2, .06, 90], [11, 3, .055, 85], [11, 3.5, .05, 80], [11, 4.5, .05, 80], [11, 4.8, .05, 75],
        [8, 5, .05, 75], [4, 5, .05, 80], [1, 4, .055, 90], [.25, 4, .07, 100], [12, 5, .048, 75], [14, 3.69, .05, 80], [16, 2.74, .055, 85], [18, 2.08, .06, 90], [20, 1.55, .07, 90], [22, 1.08, .08, 95], [24, .676, .1, 105], [25.5, .391, .13, 110],
        [11, 1, .08, 100], [.001, 4, .07, 110], [.01, 4, .07, 115], [.05, 4, .07, 110], [.1, 4, .07, 105], [11, 1, .08, 100], [2, 4, .05, 85], [20, 1, .08, 100], [.005, 4, .07, 115], [.02, 4, .07, 115],
        [.01, 4, .02, 110, 1], [.1, 4, .02, 115, 1]
      ],
      ftests: [
        [11, 4, .05, 99.9], [11, 1, .107, 117], [11, 1, .08, 124], [11, .25, .16, 148], [11, 2.5, .055, 109], [11, 5, .048, 95.7], [11, .01, .2, 264], [11, .05, .2, 199], [11, .1, .2, 173], [11, .5, .11, 136], [11, .75, .095, 128], [11, 1.5, .07, 116], [11, 2, .06, 112], [11, 3, .055, 104], [11, 3.5, .05, 103], [11, 4.5, .05, 97.3], [11, 4.8, .05, 95.8],
        [8, 5, .05, 95.6], [4, 5, .05, 98], [1, 4, .055, 113], [.25, 4, .07, 124], [12, 5, .048, 95.5], [14, 3.69, .05, 101], [16, 2.74, .055, 106], [18, 2.08, .06, 111], [20, 1.55, .07, 114], [22, 1.08, .08, 121], [24, .676, .1, 128], [25.5, .391, .13, 138],
        [11, 1, .08, 124], [.001, 4, .07, 135], [.01, 4, .07, 145], [.05, 4, .07, 138], [.1, 4, .07, 132], [11, 4, .0025, 123], [11, 4, .02, 115], [11, 4, .0649, 94.6], [11, 1, .08, 125], [2, 4, .05, 108], [20, 1, .08, 124],
        [.005, 4, .07, 145], [.02, 4, .07, 143], [.01, 4, .02, 139], [.1, 4, .02, 144]
      ]
    })]
  });
})();

/* Provisional tool: Ø8 derived from the Ø12 and Ø10 data by scaling, one verified Seco point (ap 9, ae 3) */
(function () {
  const b = TOOLS[0], s = b.sets[0], t = TOOLS[1].sets[0], sc = (tb, f) => tb.map(([x, y]) => [x, y * f]);
  TOOLS.push({
    code: "JS720080D2R050.0Z6-HXT",
    type: b.type,
    family: b.family,
    D: 8, R: .5, z: 6, apmxs: 23, oal: 63, p: 25, dap: 9, dae: 3,
    sets: [Object.assign({}, s, {
      kr: [[.001, 2.187], [.00625, 1.609], [.0125, 1.41], [.01875, 1.299], [.025, 1.254], [.03125, 1.2214], [.0375, 1.1946], [.0625, 1.1204], [.125, 1.0312], [.25, .9229], [.375, .8636], [.5, .8146]],
      vap: [[.0008, 1.234], [.002, 1.322], [.005, 1.369], [.01, 1.382], [.02, 1.3755], [.05, 1.3426], [.1, 1.302], [.25, 1.2306], [.5, 1.1777], [1, 1.1378]].concat(s.vap.filter(q => q[0] > 1)),
      hmax: [[.01875, .05453]].concat(sc(s.hmax, .6778)),
      hmin: sc(s.hmin, .6778),
      aemax: [[10.25, .5], [10.5, .4575], [11, .396], [11.5, .36], [12, .3325], [14, .2488], [16, .1863], [18, .1338], [19, .1116], [20, .0898], [21, .0689], [22.5, .0394]],
      fap: t.fap.map(([x, y]) => x >= 8 ? [x, 1] : [x, y]),
      gf: [[.0386, 140.9], [.38, 135], [.76, 122.2], [1, 115.6]],
      fzhi: .208, fzlo: .008,
      tests: [
        [9, 3, .04, 85], [9, .008, .16, 215], [9, .05, .16, 160], [9, .25, .12, 120], [9, .5, .08, 110], [9, 2, .046, 90], [9, 4, .04, 80], [.25, 3, .055, 105],
        [22.5, .315, .1, 115], [22.5, .1, .16, 135], [22.5, .15, .15, 125], [22.5, .2, .13, 120], [22.5, .3, .11, 115],
        [10.5, 3, .04, 85], [11, 2.5, .042, 85], [11.5, 2.5, .042, 85], [19, .7, .07, 105], [21, .44, .09, 110],
        [.5, 3, .058, 100, 1], [.05, 3, .058, 115, 1], [.0008, 3, .058, 105, 1], [.002, 3, .058, 115, 1], [.005, 3, .058, 115, 1], [.01, 3, .058, 115, 1], [.02, 3, .058, 115, 1], [.1, 3, .058, 110, 1],
        [.005, 3, .055, 115], [.01, 3, .055, 115], [.02, 3, .055, 115], [.0008, 3, .055, 105], [.002, 3, .055, 110], [.05, 3, .055, 115], [.1, 3, .055, 110], [.5, 3, .055, 100],
        [9, 1, .06, 100], [9, 1.5, .05, 95], [9, 3.5, .04, 80], [5, 3, .04, 85], [2, 3, .042, 90], [15, 1, .06, 100]
      ],
      ftests: [
        [9, 3, .04, 106], [9, 1, .0775, 119], [1, 3, .0587, 113], [9, .008, .16, 268], [9, .05, .16, 197], [9, .25, .12, 149], [9, .5, .08, 138], [9, 2, .046, 113], [9, 4, .04, 99.6], [.25, 3, .055, 130],
        [22.5, .315, .1, 144], [10, 2, .046, 112], [12, 2, .046, 112], [14, 2, .046, 112], [16, 2, .046, 112], [18, 2, .046, 111], [20, 2, .046, 111],
        [22.5, .1, .16, 170], [22.5, .15, .15, 158], [22.5, .2, .13, 152], [22.5, .3, .11, 144], [10.5, 3, .04, 105], [11, 2.5, .042, 109], [11.5, 2.5, .042, 109], [19, .7, .07, 130], [21, .44, .09, 137],
        [9, 3, .002, 122], [9, 3, .02, 117], [9, 3, .0526, 100], [9, .1, .167, 171], [9, .15, .167, 157], [9, .2, .167, 147],
        [.5, 3, .058, 123], [.05, 3, .058, 141], [.0008, 3, .058, 131], [.002, 3, .058, 140], [.005, 3, .058, 145], [.01, 3, .058, 146], [.02, 3, .058, 145], [.1, 3, .058, 137],
        [.005, 3, .055, 145], [.01, 3, .055, 146], [.02, 3, .055, 145], [.0008, 3, .055, 130], [.002, 3, .055, 140], [.05, 3, .055, 142], [.1, 3, .055, 138], [.5, 3, .055, 124],
        [9, 1, .06, 125], [9, 1.5, .05, 118], [9, 3.5, .04, 102], [5, 3, .04, 108], [2, 3, .042, 112], [15, 1, .06, 124], [.1, 3, .02, 146], [.0008, 3, .02, 114]
      ]
    })]
  });
})();

/* Seco Feedmax Ø10 solid drill in S12 titanium */
TOOLS.push({
  code: "SD205A-10.0-48-10R1-M",
  type: "Drill",
  family: "Seco Feedmax - Single Diameter Drills",
  D: 10, pointAngle: 140, apmxs: 48, oal: 103, p: 65,
  sets: [{
    material: "S12 Titanium, medium alloyed, (α+β)",
    op: "Solid Drilling",
    coolant: "Emulsion",
    coolantMedia: "Emulsion 10%",
    fnMin: .134, fnMax: .207, fnRec: .17,
    vcMin: 30.3, vcMax: 60.4, vcRec: 50,
    tests: [
      [.17, 50, 1592, 271, 21.2],
      [.134, 50, 1592, 213, 16.7],
      [.134, 30.3, 964, 129, 10.1],
      [.134, 60.4, 1923, 258, 20.2],
      [.207, 30.3, 964, 200, 15.6],
      [.207, 60.4, 1923, 398, 31.2]
    ]
  }]
});

/* Seco Feedmax Ø8 solid drill in S12 titanium */
TOOLS.push({
  code: "SD205A-8.0-42-8R1-M",
  type: "Drill",
  family: "Seco Feedmax - Single Diameter Drills",
  D: 8, pointAngle: 140, apmxs: 42, oal: 91, p: 50,
  sets: [{
    material: "S12 Titanium, medium alloyed, (α+β)",
    op: "Solid Drilling",
    coolant: "Emulsion",
    coolantMedia: "Emulsion 10%",
    fnMin: .115, fnMax: .178, fnRec: .14,
    vcMin: 29.6, vcMax: 59, vcRec: 49,
    tests: [
      [.14, 49, 1950, 273, 13.7],
      [.115, 29.6, 1178, 135, 6.8],
      [.115, 59, 2348, 270, 13.5],
      [.178, 59, 2348, 418, 21],
      [.178, 29.6, 1178, 210, 10.5]
    ]
  }]
});

/* Seco Feedmax Ø12 solid drill in S12 titanium */
TOOLS.push({
  code: "SD205A-12.0-56-12R1-M",
  type: "Drill",
  family: "Seco Feedmax - Single Diameter Drills",
  D: 12, pointAngle: 140, apmxs: 56, oal: 118, p: 75,
  sets: [{
    material: "S12 Titanium, medium alloyed, (α+β)",
    op: "Solid Drilling",
    coolant: "Emulsion",
    coolantMedia: "Emulsion 10%",
    fnMin: .152, fnMax: .237, fnRec: .19,
    vcMin: 30.5, vcMax: 60.9, vcRec: 50,
    tests: [
      [.19, 50, 1326, 252, 28.5],
      [.152, 30.5, 809, 123, 13.9],
      [.152, 60.9, 1615, 246, 27.7],
      [.237, 60.9, 1615, 383, 43.2],
      [.237, 30.5, 809, 192, 21.6]
    ]
  }]
});

/* Ø52 high feed facemill in S12 titanium. Tables are [x, value], fitted to Seco panels */
TOOLS.push({
  code: "SPKT140523TN-M14 MP2050",
  type: "Facemill",
  family: "High Feed SP - Insert Size 14",
  holder: "R220.21-0052-SP14.5A",
  D: 52, R: 4, z: 5, apmxs: 1.8, oal: 40, p: 40, dap: 1.5, dae: 16,
  sets: [{
    material: "S12 Titanium, medium alloyed, (α+β)",
    op: "Face milling",
    coolant: "Emulsion",
    apmin: .442, dc: 29.05, dwk: 10.333,
    /* by ae (mm), at ap 1.5, log interpolation */
    fzlo: [[.52, 1.98], [1, 1.98], [5, 1.02], [10, .762], [16, .672], [20, .659], [26.3, .659]],
    fzhi: [[.52, 3.51], [1, 3.51], [5, 1.83], [10, 1.36], [16, 1.19], [20, 1.17], [26.3, 1.17]],
    frec: [[.52, 2.9], [1, 2.9], [5, 1.5], [10, 1.1], [16, .95], [26.3, .95]],
    vmax: [[.52, 95], [1, 86.9], [5, 83.7], [10, 83.5], [16, 82.1], [20, 80], [25, 78.3], [26.3, 77.9]],
    vratio: [[.52, .947], [.66, .925], [1, .978], [5, .896], [10, .778], [16, .731], [20, .6875], [25, .7024], [26.3, .706]],
    /* factors by ap (mm), linear */
    fzap: [[.442, 1.065], [.5, 1.055], [1, 1.014], [1.2, 1.008], [1.5, 1], [1.79, .995]],
    frap: [[.442, 1.065], [.5, 1.055], [1, 1.014], [1.2, 1.008], [1.5, 1], [1.79, .966]],
    vap: [[.442, .947], [.5, .945], [1, .973], [1.2, .983], [1.5, 1], [1.79, 1.028]],
    vrap: [[.442, .939], [.5, .942], [1, .933], [1.2, .93], [1.5, 1], [1.79, 1.026]],
    aemax: [[1.2, 29.1], [1.5, 26.3], [1.79, .66]],
    /* ap, ae, fz, Vc, fz min, fz max, Vc min, Vc max, rpm, feed */
    tests: [
      [1.5, 16, .95, 60, .672, 1.19, 35.2, 82.1, 429, 2040],
      [.442, 26, 1, 49, .702, 1.24, 31.6, 73.9, 464, 2320],
      [.5, 26, 1, 49, .695, 1.23, 31.6, 73.7, 455, 2280],
      [1, 26, .95, 50, .668, 1.18, 32.5, 75.9, 404, 1920],
      [1.2, 26, .95, 50, .664, 1.18, 32.8, 76.7, 384, 1820],
      [1.79, .52, 2.8, 95, 1.97, 3.5, 41.8, 97.7, 636, 8910],
      [1.5, .52, 2.9, 90, 1.98, 3.51, 40.6, 95, 643, 9330],
      [1.5, 1, 2.9, 85, 1.98, 3.51, 37.2, 86.9, 608, 8810],
      [1.5, 5, 1.5, 75, 1.02, 1.83, 35.9, 83.7, 536, 4020],
      [1.5, 10, 1.1, 65, .762, 1.36, 35.7, 83.5, 465, 2560],
      [1.5, 20, .95, 55, .659, 1.17, 34.3, 80, 393, 1870],
      [1.5, 25, .95, 55, .659, 1.17, 33.5, 78.3, 393, 1870],
      [1.5, 26.3, .95, 55, .659, 1.17, 33.4, 77.9, 393, 1870],
      [1.79, .66, 2.8, 90, 1.97, 3.5, 40.6, 94.7, 603, 8440]
    ]
  }]
});

/* Ø80 high feed facemill in S12 titanium. Tables are [x, value], fitted to the supplied Seco panels */
TOOLS.push({
  code: "SPKT140523TN-M14 MP2050",
  type: "Facemill",
  family: "High Feed SP - Insert Size 14",
  holder: "R220.21-0080-SP14.7A",
  D: 80, R: 4, z: 7, apmxs: 1.8, oal: 50, p: 50, dap: 1.5, dae: 24,
  sets: [{
    material: "S12 Titanium, medium alloyed, (α+β)",
    op: "Face milling",
    coolant: "Emulsion",
    apmin: .442, dc: 57.03, vminR: .428, frecStep: .1, fzMinVc: 1.0848,
    dw: [[.442, 61.5], [.5, 62], [1.5, 72.5], [1.79, 75.5], [1.8, 75.6]],
    /* by ae (mm), at ap 1.5, log interpolation */
    fzlo: [[.8, 1.981], [5, 1.232], [24, .689], [51, .659], [57, .659]],
    fzhi: [[.8, 3.512], [5, 2.237], [24, 1.22], [51, 1.164], [57, 1.164]],
    frec: [[.8, 2.85], [5, 1.8], [24, 1], [51, .95], [57, .95]],
    vmax: [[.8, 90.57], [5, 80.35], [24, 76.7], [51, 74.58], [57, 75.11]],
    vratio: [[.8, .9872], [5, .9138], [24, .7823], [51, .6488], [57, .6303]],
    /* factors by ap (mm), linear */
    fzap: [[.442, 1.065], [.5, 1.055], [1, 1.014], [1.2, 1.008], [1.5, 1], [1.79, .995]],
    frap: [[.442, 1.065], [.5, 1.055], [1, 1.014], [1.2, 1.008], [1.5, 1], [1.79, .966]],
    vap: [[.442, .9506], [.5, .9533], [1.5, 1], [1.79, 1.0135], [1.8, 1.0135]],
    vrap: [[.442, 1], [.5, 1], [1.5, 1], [1.79, .9931], [1.8, .9931]],
    aemax: [[1.2, 57], [1.5, 40.6], [1.79, 1.01]],
    /* ap, ae, fz, Vc, fz min, fz max, Vc min, Vc max, rpm, feed */
    tests: [
      [1.5, 24, 1, 60, .689, 1.22, 32.8, 76.7, 264, 1850],
      [.442, 51, 1, 46, .702, 1.24, 30.3, 70.9, 238, 1670],
      [1.79, .8, 2.8, 90, 1.97, 3.5, 39.3, 91.8, 380, 7450],
      [.442, .8, 3, 85, 2.11, 3.74, 36.8, 86.1, 440, 9230],
      [.442, 57, 1, 45, .702, 1.24, 30.6, 71.4, 233, 1630],
      [.5, 5, 1.9, 70, 1.3, 2.36, 32.8, 76.6, 359, 4770],
      [.442, .8, 2.11, 90, 2.11, 3.74, 40, 93.4, 465, 6870]
    ]
  }]
});

/* Ø32 high feed facemill in S12 titanium. Tables are [x, value], fitted to the supplied Seco panels */
TOOLS.push({
  code: "LPKT09T420TR-M13 MP2050",
  type: "Facemill",
  family: "High Feed 2 - Insert Size 09",
  holder: "R217.21-1632.RE-LP09.3A",
  D: 32, R: 2, z: 3, apmxs: 1.8, oal: 35, p: 35, dap: 1.2, dae: 17,
  sets: [{
    material: "S12 Titanium, medium alloyed, (α+β)",
    op: "Face milling",
    coolant: "Emulsion",
    apmin: .2, apCut: 1.8, dc: 19.03, vminR: .428,
    dw: [[.2, 23], [.5, 25.2], [1, 27.6], [1.2, 28.4], [1.3, 28.8], [1.5, 29.4], [1.7, 30], [1.79, 30.2], [1.8, 30.4]],
    /* by ae (mm), at ap 1.2, log interpolation */
    fzlo: [[.297, 2.04], [.32, 2.013], [3, 1.12], [3.11, 1.101], [5, .855], [10, .676], [17, .64], [19, .64]],
    fzhi: [[.297, 3.314], [.32, 3.302], [3, 1.905], [3.11, 1.871], [5, 1.468], [10, 1.153], [17, 1.12], [19, 1.12]],
    frec: [[.297, 2.3], [.32, 2.3], [3, 1.3], [3.11, 1.3], [5, 1.1], [10, .85], [17, .9], [19, .9]],
    vmax: [[.297, 93.24], [.32, 91.63], [3, 78.46], [3.11, 78.03], [5, 75.79], [10, 74.65], [17, 68.4], [19, 68.4]],
    vratio: [[.297, .9884], [.32, .993], [3, .8868], [3.11, .8916], [5, .8242], [10, .7671], [17, .6871], [19, .6871]],
    /* factors by ap (mm), linear. Above 1.3 the ae 17 series is no longer reachable, so the 1.2 to 1.3 slope continues. */
    fzap: [[.2, 1.4266], [.5, 1.4266], [1, 1.0953], [1.2, 1], [1.3, .9609], [1.5, .8828], [1.7, .8047], [1.79, .7695], [1.8, .7656]],
    fzhiap: [[.2, 1.4464], [.5, 1.4464], [1, 1.1071], [1.2, 1], [1.3, .9732], [1.5, .9196], [1.7, .8661], [1.79, .842], [1.8, .8393]],
    frap: [[.2, 1.4444], [.5, 1.4444], [1, 1.1111], [1.2, 1], [1.3, 1], [1.8, 1]],
    vap: [[.2, 1.193], [.5, 1.0292], [1, .9956], [1.2, 1], [1.3, .9868], [1.5, .9605], [1.7, .9342], [1.79, .9224], [1.8, .9211]],
    vrap: [[.2, .981], [.5, .992], [1, 1.004], [1.2, 1], [1.3, 1.013], [1.5, 1], [1.7, 1], [1.79, 1], [1.8, 1]],
    zeroCut: { vmin: 12, vmax: 27.9, vrec: 27 },
    aemin: [[1.7, .32], [1.79, .297], [1.8, 0]],
    aemax: [[1.3, 19], [1.5, 10.6], [1.7, 3.11], [1.79, .297], [1.8, 0]],
    /* ap, ae, fz, Vc, fz min, fz max, Vc min, Vc max, rpm, feed */
    tests: [
      [1.2, 17, .9, 47, .64, 1.12, 29.3, 68.4, 527, 1420],
      [.2, 17, 1.3, 55, .913, 1.62, 35, 81.6, 762, 2970],
      [.5, 17, 1.3, 48, .913, 1.62, 30.1, 70.4, 606, 2360],
      [1, 17, 1, 47, .701, 1.24, 29.1, 68.1, 541, 1620],
      [1.3, 17, .9, 47, .615, 1.09, 28.9, 67.5, 520, 1400],
      [1.5, 10, .85, 55, .597, 1.06, 30.7, 71.7, 595, 1520],
      [1.5, 5, 1.1, 60, .755, 1.35, 31.2, 72.8, 649, 2140],
      [1.7, 3, 1.3, 65, .901, 1.65, 31.4, 73.3, 689, 2690],
      [1.7, .32, 2.3, 85, 1.62, 2.86, 36.7, 85.6, 901, 6210],
      [1.7, 3.11, 1.3, 65, .886, 1.62, 31.2, 72.9, 689, 2690],
      [1.79, .297, 2.3, 85, 1.57, 2.79, 36.8, 86, 893, 6160],
      [1.8, 0, 0, 27, 0, 0, 12, 27.9, 283, 0]
    ]
  }]
});

/* ---------- helpers ---------- */
function interp(t, x, log) {
  if (x <= t[0][0]) return t[0][1];
  if (x >= t[t.length - 1][0]) return t[t.length - 1][1];
  for (let i = 1; i < t.length; i++) {
    if (x <= t[i][0]) {
      const [a, b] = t[i - 1], [c, d] = t[i];
      const u = log ? Math.log(x / a) / Math.log(c / a) : (x - a) / (c - a);
      return b + u * (d - b);
    }
  }
}

const p3 = (v) => Number(v.toPrecision(3));
const r5 = (v) => Math.round(v / 5) * 5;
const nr = (v) => {
  const s = v < .05 ? .002 : v < .1 ? .005 : v < .2 ? .01 : .02;
  return +(Math.round(v / s) * s).toFixed(3);
};

const T = () => {
  const t = TOOLS[$("tool").value];
  const s = t?.sets.find(s => s.material === $("mat").value && s.op === $("op").value);
  return s ? Object.assign({}, t, s) : null;
};

const isDrill = (t) => t?.type === "Drill";
const isFace = (t) => t?.type === "Facemill";

function faceWin(t, ap, ae, fz) {
  const at = (k) => interp(t[k], ap);
  const dw = t.dw ? interp(t.dw, ap) : Math.min(t.D, t.dc + t.dwk * ap);
  const apmax = t.apCut ?? t.apmxs;
  const aemin = t.aemin ? interp(t.aemin, ap) : t.D / 100;
  const aemax = p3(at("aemax"));
  if (!(aemax > 0)) {
    const z = t.zeroCut || { vmin: 0, vmax: 0, vrec: 0 };
    return {
      vmax: z.vmax, vmin: z.vmin, vrec: z.vrec, fzmin: 0, fzmax: 0, frec: 0,
      apmin: t.apmin, apmax, aemin: 0, aemax: 0, dw
    };
  }
  const aeUse = Math.min(Math.max(ae || aemin, aemin), aemax);
  const by = (k) => interp(t[k], aeUse, 1);
  const fzmin = by("fzlo") * at("fzap"), fzmax = by("fzhi") * at(t.fzhiap ? "fzhiap" : "fzap");
  const step = t.frecStep || .05;
  const frec = +(Math.round(by("frec") * at("frap") / step) * step).toFixed(2);
  const vmax0 = by("vmax") * at("vap");
  let vmax = vmax0;
  if (t.fzMinVc && fz > 0 && fz < frec && frec > fzmin) {
    vmax *= 1 + (t.fzMinVc - 1) * (frec - fz) / (frec - fzmin);
  }
  return {
    vmax,
    vmin: vmax * (t.vminR || .4285),
    vrec: Math.round(vmax0 * by("vratio") * at("vrap")),
    fzmin, fzmax, frec,
    apmin: t.apmin,
    apmax,
    aemin,
    aemax,
    dw
  };
}
const trunc1 = (v) => (Math.floor(v * 10 + 1e-9) / 10).toFixed(1);

function setMode(t) {
  const drill = isDrill(t);
  document.querySelectorAll(".mill-only").forEach(el => { el.hidden = drill || !t; });
  $("lfz").textContent = drill ? "Desired feed/rev, mm/rev" : "Desired feed/tooth, mm/tooth";
  $("tags").textContent = !t ? "METRIC" : drill ? "METRIC / SOLID DRILLING" : isFace(t) ? "METRIC / FACE MILLING" : "METRIC / SIDE MILLING";
  $("note").hidden = drill;
  $("note").textContent = drill ? "" : "Example data for Seco tools in titanium. No chatter, tool strength or collision checks.";
}

function win(t, ap, ae, fz) {
  if (isFace(t)) return faceWin(t, ap, ae, fz);
  const r = Math.min(Math.max(ae / t.D, 1e-6), .5);
  const c = 2 * Math.sqrt(r * (1 - r));
  const ff = interp(t.fap, ap);
  const fzmax = Math.min(interp(t.hmax, r, 1) * ff / c, t.fzhi);
  const fzmin = Math.min(interp(t.hmin, r, 1) * ff / c, t.fzlo);
  const frec = nr(fzmax * t.frecR);
  const fu = fz > 0 ? fz : frec;
  const gr = interp(t.gf, frec / fzmax);
  const lg = Math.log10(ap / (t.sg0 || .01));
  const sg = Math.max(-1.2, Math.min(1, (lg < 0 ? (t.sgb || 1) : (t.sga || .5)) * lg));
  const vmax = interp(t.kr, r, 1) * (gr + sg * (interp(t.gf, fu / fzmax) - gr)) * interp(t.vap, ap, 1);
  return {
    r, c, vmax,
    vmin: vmax * t.vminR,
    vrec: r5(vmax * t.recR),
    fzmax, fzmin, frec,
    apmin: t.D / 1e4,
    apmax: t.apmxs - t.R,
    aemin: t.D / 1e3,
    aemax: t.D * interp(t.aemax, ap)
  };
}

/* ---------- UI ---------- */
let tf = false, tv = false;

function preview(t) {
  const pv = parseFloat($("pst").value), lo = t.apmxs, hi = t.oal - MIN_CLAMP, ok = isFace(t) || (pv >= lo && pv <= hi);
  $("rp").textContent = isFace(t) ? "[fixed, head screwed into arbor]" : `[${lo} - ${hi}]`;
  $("pst").disabled = isFace(t);
  $("pst").classList.toggle("bad", !ok);
  $("mp").textContent = ok ? "" : `P must be between ${lo} and ${hi} mm.`;
  if (isFace(t)) {
    $("prev").innerHTML = `<svg width="100%" viewBox="0 40 380 240" role="img"><title>Facemill preview, not to scale</title>
<path d="M110 90L128 80H200V180H128L110 170Z" fill="var(--acc)" fill-opacity=".2" stroke="var(--mute)"/>
<rect x="200" y="95" width="130" height="70" fill="var(--bg)" stroke="var(--line)"/>
<text x="265" y="130" text-anchor="middle">Arbor</text>
<text x="155" y="62" text-anchor="middle">Z = ${t.z}, R = ${t.R}</text>
<text x="100" y="134" text-anchor="end">Ø = ${t.D} mm</text>
<line class="dim" x1="110" y1="210" x2="200" y2="210"/><line class="ext" x1="110" y1="174" x2="110" y2="218"/><line class="ext" x1="200" y1="184" x2="200" y2="218"/>
<text x="155" y="232" text-anchor="middle">P = OAL = ${t.oal} mm</text>
<text x="155" y="252" text-anchor="middle">Max ap = ${t.apmxs} mm</text>
<text x="370" y="274" text-anchor="end" style="font-size:11px;fill:var(--mute)">Not to scale</text></svg>`;
    return;
  }
  if (isDrill(t)) {
    $("prev").innerHTML = `<svg width="100%" viewBox="0 40 380 240" role="img"><title>Drill preview, not to scale</title><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9" fill="none" stroke="var(--mute)" stroke-width="1.2"/></marker></defs>
<rect x="275" y="80" width="77" height="100" rx="4" fill="var(--bg)" stroke="var(--line)"/>
<text x="313" y="98" text-anchor="middle" dominant-baseline="central">Holder</text>
<path d="M340 110H128L110 130L128 150H340Z" fill="var(--bg)" stroke="var(--mute)"/>
<path d="M200 110H128L110 130L128 150H200Z" fill="var(--acc)" fill-opacity=".2" stroke="var(--mute)"/>
<path d="M128 118L118 130L128 142" fill="none" stroke="var(--acc)" stroke-opacity=".8"/>
<line x1="275" y1="110" x2="275" y2="150" stroke="var(--mute)"/>
<line class="ext" x1="104" y1="110" x2="84" y2="110"/><line class="ext" x1="104" y1="150" x2="84" y2="150"/>
<line class="dim" x1="90" y1="112" x2="90" y2="148" marker-start="url(#ar)" marker-end="url(#ar)"/>
<text x="80" y="130" text-anchor="end" dominant-baseline="central">Ø = ${t.D} mm</text>
<line class="dim" x1="78" y1="78" x2="110" y2="130" marker-end="url(#ar)"/>
<text x="28" y="72" dominant-baseline="central">${t.pointAngle}°</text>
<line class="ext" x1="110" y1="154" x2="110" y2="262"/><line class="ext" x1="200" y1="154" x2="200" y2="205"/><line class="ext" x1="275" y1="182" x2="275" y2="232"/><line class="ext" x1="340" y1="152" x2="340" y2="259"/>
<line class="dim" x1="112" y1="205" x2="198" y2="205" marker-start="url(#ar)" marker-end="url(#ar)"/>
<text x="155" y="195" text-anchor="middle" dominant-baseline="central">CL = ${t.apmxs} mm</text>
<line class="dim" x1="112" y1="232" x2="273" y2="232" marker-start="url(#ar)" marker-end="url(#ar)"/>
<text x="192" y="222" text-anchor="middle" dominant-baseline="central">P = ${isFinite(pv) ? pv : "?"} mm</text>
<line class="dim" x1="112" y1="259" x2="338" y2="259" marker-start="url(#ar)" marker-end="url(#ar)"/>
<text x="225" y="249" text-anchor="middle" dominant-baseline="central">OAL = ${t.oal} mm</text>
<text x="370" y="274" text-anchor="end" style="font-size:11px;fill:var(--mute)">Not to scale</text></svg>`;
    return;
  }
  $("prev").innerHTML = `<svg width="100%" viewBox="0 40 380 240" role="img"><title>Tool preview, not to scale</title><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9" fill="none" stroke="var(--mute)" stroke-width="1.2"/></marker></defs>
<rect x="275" y="80" width="77" height="100" rx="4" fill="var(--bg)" stroke="var(--line)"/>
<text x="313" y="98" text-anchor="middle" dominant-baseline="central">Holder</text>
<path d="M340 110H118A8 8 0 0 0 110 118V142A8 8 0 0 0 118 150H340Z" fill="var(--bg)" stroke="var(--mute)"/>
<path d="M200 110H118A8 8 0 0 0 110 118V142A8 8 0 0 0 118 150H200Z" fill="var(--acc)" fill-opacity=".2" stroke="var(--mute)"/>
<path d="M122 150L142 110M150 150L170 110M178 150L198 110" fill="none" stroke="var(--acc)" stroke-opacity=".7"/>
<line x1="275" y1="110" x2="275" y2="150" stroke="var(--mute)"/>
<line class="ext" x1="104" y1="110" x2="84" y2="110"/><line class="ext" x1="104" y1="150" x2="84" y2="150"/>
<line class="dim" x1="90" y1="112" x2="90" y2="148" marker-start="url(#ar)" marker-end="url(#ar)"/>
<text x="80" y="130" text-anchor="end" dominant-baseline="central">Ø = ${t.D} mm</text>
<line class="dim" x1="84" y1="88" x2="111" y2="112" marker-end="url(#ar)"/>
<text x="28" y="82" dominant-baseline="central">R = ${t.R}</text>
<line class="dim" x1="155" y1="70" x2="155" y2="108" marker-end="url(#ar)"/>
<text x="155" y="58" text-anchor="middle" dominant-baseline="central">Z = ${t.z}</text>
<line class="ext" x1="110" y1="154" x2="110" y2="262"/><line class="ext" x1="200" y1="154" x2="200" y2="205"/><line class="ext" x1="275" y1="182" x2="275" y2="232"/><line class="ext" x1="340" y1="152" x2="340" y2="259"/>
<line class="dim" x1="112" y1="205" x2="198" y2="205" marker-start="url(#ar)" marker-end="url(#ar)"/>
<text x="155" y="195" text-anchor="middle" dominant-baseline="central">CL = ${t.apmxs} mm</text>
<line class="dim" x1="112" y1="232" x2="273" y2="232" marker-start="url(#ar)" marker-end="url(#ar)"/>
<text x="192" y="222" text-anchor="middle" dominant-baseline="central">P = ${isFinite(pv) ? pv : "?"} mm</text>
<line class="dim" x1="112" y1="259" x2="338" y2="259" marker-start="url(#ar)" marker-end="url(#ar)"/>
<text x="225" y="249" text-anchor="middle" dominant-baseline="central">OAL = ${t.oal} mm</text>
<text x="370" y="274" text-anchor="end" style="font-size:11px;fill:var(--mute)">Not to scale</text></svg>`;
}

function info() {
  const t = T();
  if (!t) {
    $("info").innerHTML = "";
    $("prev").innerHTML = "";
    return;
  }
  if ($("pst").dataset.tool !== $("tool").value) {
    $("pst").value = t.p;
    $("pst").dataset.tool = $("tool").value;
  }
  preview(t);
  const rows = isDrill(t)
    ? [
      ["Family", t.family],
      ["Cutting diameter, Ø", t.D + " mm"],
      ["Point angle", t.pointAngle + "°"],
      ["Max ap (APMXS), CL", t.apmxs + " mm"],
      ["Total length, OAL", t.oal + " mm"]
    ]
    : [
      ["Family", t.family],
      ["Cutting diameter, Ø", t.D + " mm"],
      ["Corner radius, R", t.R],
      ["Number of flutes, Z", t.z],
      ["Max ap (APMXS), CL", t.apmxs + " mm"],
      ["Total length, OAL", t.oal + " mm"]
    ];
  $("info").innerHTML = rows.map(a => `<div class="kv"><span>${a[0]}</span><span>${a[1]}</span></div>`).join("");
}

function runDrill(t, fromEdit) {
  if (fromEdit === "geo") {
    tf = false;
    tv = false;
  }
  if (!tf) $("fz").value = t.fnRec;
  if (!tv) $("vc").value = t.vcRec;
  $("rfz").textContent = `[${t.fnMin} - ${t.fnMax}]`;
  $("rvc").textContent = `[${t.vcMin} - ${t.vcMax}]`;

  const fn = parseFloat($("fz").value), vc = parseFloat($("vc").value);
  const err = [];
  const chk = (id, m, bad) => {
    $(id).classList.toggle("bad", !!bad);
    $("m" + id).textContent = bad ? m : "";
    if (bad) err.push(m);
  };
  chk("fz", `Feed/rev must be between ${t.fnMin} and ${t.fnMax} mm/rev.`, !(fn >= t.fnMin && fn <= t.fnMax));
  chk("vc", `Cutting speed must be between ${t.vcMin} and ${t.vcMax} m/min.`, !(vc >= t.vcMin && vc <= t.vcMax));

  const rpm = vc * 1000 / (Math.PI * t.D), vf = fn * rpm, Q = t.D * fn * vc / 4;
  const warn = [];
  if (rpm > num("mrpm")) warn.push(`rpm ${Math.round(rpm)} exceeds machine maximum ${num("mrpm")}.`);
  if (vf > num("mfeed")) warn.push(`Feed ${Math.round(vf)} mm/min exceeds machine maximum ${num("mfeed")}.`);
  $("orpm").textContent = Math.round(rpm);
  $("ofeed").textContent = vf.toLocaleString("en-US", { maximumFractionDigits: 0 });
  $("o1").textContent = `Solid drilling · Ø ${t.D} mm`;
  const all = err.concat(warn);
  $("ban").className = "banner " + (all.length ? "err" : "ok");
  $("ban").innerHTML = all.length
    ? "Warning:<br>" + all.join("<br>")
    : "All values within range. Recommended = " + t.vcRec + " m/min, " + t.fnRec + " mm/rev.";
  const row = (a, b, c) => (a + " ").padEnd(17) + String(b).padStart(9) + " " + c;
  $("res").textContent = [
    row("Feed/rev", fn.toFixed(3), "mm/rev"),
    row("Cutting speed", vc, "m/min"),
    row("Coolant media", t.coolantMedia || t.coolant, ""),
    row("RPM", Math.round(rpm), "rev/min"),
    row("Feed speed", Math.round(vf), "mm/min"),
    row("Removal rate Q", trunc1(Q), "cm³/min")
  ].join("\n");
}

function run(fromEdit) {
  const t = T();
  if (!t) {
    setMode(null);
    $("ban").className = "banner err";
    $("ban").textContent = $("tool").value === ""
      ? "No tools match the selected type and diameter."
      : "No cutting data for this tool, material and operation yet.";
    ["ap", "ae", "fz", "vc"].forEach(i => {
      $("r" + i).textContent = "";
      $("m" + i).textContent = "";
      $(i).classList.remove("bad");
    });
    $("orpm").textContent = "-";
    $("ofeed").textContent = "-";
    $("o1").textContent = "";
    $("res").textContent = "";
    return;
  }

  setMode(t);
  if (isDrill(t)) {
    runDrill(t, fromEdit);
    return;
  }

  const ap = parseFloat($("ap").value), ae = parseFloat($("ae").value);
  const faceZero = isFace(t) && ap > 0 && win(t, ap, ae || t.D / 100).aemax === 0;
  if (!(ap > 0) || (!(ae > 0) && !faceZero)) {
    $("ban").className = "banner err";
    $("ban").textContent = "Enter ap and ae.";
    return;
  }
  if (fromEdit === "geo") {
    tf = false;
    tv = false;
  }
  const w0 = win(t, ap, ae);
  if (!tf) $("fz").value = w0.frec;
  const fzv = parseFloat($("fz").value) || w0.frec;
  const w = win(t, ap, ae, fzv);
  if (!tv) $("vc").value = w.vrec;
  $("rap").textContent = `[${p3(w.apmin)} - ${p3(w.apmax)}]`;
  $("rae").textContent = `[${p3(w.aemin)} - ${p3(w.aemax)}]`;
  $("rfz").textContent = `[${p3(w.fzmin)} - ${p3(w.fzmax)}]`;
  $("rvc").textContent = `[${p3(w.vmin)} - ${p3(w.vmax)}]`;

  const fz = parseFloat($("fz").value), vc = parseFloat($("vc").value);
  const err = [];
  const chk = (id, m, bad) => {
    $(id).classList.toggle("bad", !!bad);
    $("m" + id).textContent = bad ? m : "";
    if (bad) err.push(m);
  };
  chk("ap", `ap must be between ${p3(w.apmin)} and ${p3(w.apmax)} mm.`, ap < w.apmin || ap > w.apmax);
  chk("ae", `ae must be between ${p3(w.aemin)} and ${p3(w.aemax)} mm at ap ${ap} mm.`, ae < w.aemin || ae > w.aemax);
  chk("fz", `Feed/tooth must be between ${p3(w.fzmin)} and ${p3(w.fzmax)} mm/tooth.`, !(fz >= w.fzmin && fz <= w.fzmax));
  chk("vc", `Cutting speed must be between ${p3(w.vmin)} and ${p3(w.vmax)} m/min.`, !(vc >= w.vmin && vc <= w.vmax));

  const rpm = vc * 1000 / (Math.PI * (w.dw || t.D)), vf = fz * t.z * rpm, Q = ae * ap * vf / 1000;
  const hm = fz * w.c, warn = [];
  if (rpm > num("mrpm")) warn.push(`rpm ${Math.round(rpm)} exceeds machine maximum ${num("mrpm")}.`);
  if (vf > num("mfeed")) warn.push(`Feed ${Math.round(vf)} mm/min exceeds machine maximum ${num("mfeed")}.`);
  $("orpm").textContent = Math.round(rpm);
  $("ofeed").textContent = vf.toLocaleString("en-US", { maximumFractionDigits: 0 });
  $("o1").textContent = `ae ${p3(ae)} mm (${(ae / t.D * 100).toFixed(1)}% of D) · ap ${p3(ap)} mm`;
  const all = err.concat(warn);
  $("ban").className = "banner " + (all.length ? "err" : "ok");
  $("ban").innerHTML = all.length
    ? "Warning:<br>" + all.join("<br>")
    : "All values within range. Recommended = " + w.vrec + " m/min, " + w.frec + " mm/tooth.";
  const row = (a, b, c) => (a + " ").padEnd(17) + String(b).padStart(9) + " " + c;
  $("res").textContent = [
    row("Feed/tooth", fz.toFixed(4), "mm/tooth"),
    row("Cutting speed", vc, "m/min"),
    row("RPM", Math.round(rpm), "rev/min"),
    row("Feed speed", Math.round(vf), "mm/min"),
    row("Removal rate Q", Q.toFixed(1), "cm³/min"),
    row("Chip thickness", (hm * 1000).toFixed(1), "µm")
  ].join("\n");
  if (isFace(t)) {
    const at = (d) => (rpm * Math.PI * d / 1000).toFixed(1);
    $("res").textContent = [
      row("Feed/tooth", fz.toFixed(3), "mm/tooth"),
      row("Cutting speed", vc, "m/min"),
      row("Working dia. Dw", w.dw.toFixed(1), "mm"),
      row("Vc at DC", at(t.dc), "m/min"),
      row("Vc at DCX", at(t.D), "m/min"),
      row("Coolant media", t.coolant, ""),
      row("RPM", Math.round(rpm), "rev/min"),
      row("Feed speed", Math.round(vf), "mm/min"),
      row("Removal rate Q", Q.toFixed(1), "cm³/min")
    ].join("\n");
  }
}

const num = (id) => parseFloat($(id).value) || 0;

["ap", "ae"].forEach(i => $(i).addEventListener("input", () => run("geo")));
$("fz").addEventListener("input", () => { tf = true; run("edit"); });
$("vc").addEventListener("input", () => { tv = true; run("edit"); });
["mrpm", "mfeed"].forEach(i => $(i).addEventListener("input", () => run("edit")));
$("reset").onclick = () => {
  const t = TOOLS[$("tool").value];
  if (!t) return;
  if (isDrill(t)) {
    $("fz").value = t.sets[0].fnRec;
    $("vc").value = t.sets[0].vcRec;
  } else {
    $("ap").value = t.dap;
    $("ae").value = t.dae;
  }
  run("geo");
};
$("pst").addEventListener("input", () => {
  const t = T();
  if (t) preview(t);
});

function fillMat() {
  const t = TOOLS[$("tool").value];
  const m = [...new Set((t?.sets ?? []).map(s => s.material))];
  $("mat").innerHTML = m.map(x => `<option value="${x}">${x}</option>`).join("");
  fillOp();
}

function fillOp() {
  const t = TOOLS[$("tool").value];
  const o = (t?.sets ?? []).filter(s => s.material === $("mat").value).map(s => s.op);
  $("op").innerHTML = o.map(x => `<option value="${x}">${x}</option>`).join("");
}

const again = () => {
  $("sc").innerHTML = "";
  info();
  run("geo");
};

function selectTool() {
  const t = TOOLS[$("tool").value];
  fillMat();
  $("holder").replaceChildren(...(t?.holder ? [new Option(t.holder)] : []));
  $("holder").disabled = !t?.holder;
  ["tool", "mat", "op", "pst", "ap", "ae", "fz", "vc", "reset", "chk"].forEach(id => $(id).disabled = !t);
  $("ap").value = t?.dap ?? "";
  $("ae").value = t?.dae ?? "";
  setMode(t);
  if (!t) {
    ["pst", "fz", "vc"].forEach(id => $(id).value = "");
    $("pst").classList.remove("bad");
    delete $("pst").dataset.tool;
    $("rp").textContent = "";
    $("mp").textContent = "";
  }
  again();
}

function filterTools() {
  const type = $("toolType").value, diameter = $("toolDiameter").value;
  const tool = $("tool"), previous = tool.value;
  const matches = TOOLS.map((t, i) => ({ t, i }))
    .filter(({ t }) => (!type || t.type === type) && (!diameter || t.D === Number(diameter)));
  const options = matches.map(({ t, i }) => new Option(TOOLS.filter(x => x.code === t.code).length > 1 ? `${t.code} · Ø${t.D}` : t.code, i));
  tool.replaceChildren(...(options.length ? options : [new Option("No matching tools", "")]));
  if (options.some(option => option.value === previous)) tool.value = previous;
  else selectTool();
}

function updateTypeCounts() {
  [...$("toolType").options].forEach(o => {
    if (!o.value) return;
    o.textContent = `${o.value} (${TOOLS.filter(t => t.type === o.value).length})`;
  });
}

$("toolType").onchange = filterTools;
$("toolDiameter").onchange = filterTools;
$("tool").onchange = selectTool;
$("mat").onchange = () => { fillOp(); again(); };
$("op").onchange = again;
$("chk").onclick = () => {
  const t = T();
  if (!t) return;
  if (isDrill(t)) {
    let ok = 0;
    let h = "<table><tr><th>fn</th><th>Vc</th><th>Seco RPM</th><th>App RPM</th><th>Seco feed</th><th>App feed</th><th>Seco Q</th><th>App Q</th></tr>";
    t.tests.forEach(([fn, vc, rpm, vf, q]) => {
      const n = vc * 1000 / (Math.PI * t.D), f = fn * n, qq = t.D * fn * vc / 4;
      const a = Math.round(n) === rpm, b = Math.round(f) === vf, c = trunc1(qq) === q.toFixed(1);
      if (a && b && c) ok++;
      h += `<tr><td>${fn}</td><td>${vc}</td><td>${rpm}</td><td class="${a ? "" : "x"}">${Math.round(n)}</td><td>${vf}</td><td class="${b ? "" : "x"}">${Math.round(f)}</td><td>${q}</td><td class="${c ? "" : "x"}">${trunc1(qq)}</td></tr>`;
    });
    $("sc").innerHTML = `<p><b>${ok} of ${t.tests.length}</b> rows match Seco exactly.</p>` + h + "</table>";
    return;
  }
  if (isFace(t)) {
    let ok = 0;
    let h = "<table><tr><th>ap</th><th>ae</th><th>fz</th><th>Vc</th><th>fz range</th><th>Vc range</th><th>RPM</th><th>Feed</th></tr>";
    const near = (a, b) => b === 0 ? Math.abs(a) < 1e-6 : Math.abs(a / b - 1) < .01;
    t.tests.forEach(([ap, ae, fz, vc, lo, hi, vlo, vhi, rpm, vf]) => {
      const w = win(t, ap, ae, fz), rec = win(t, ap, ae || t.D / 100), n = vc * 1000 / (Math.PI * w.dw), f = fz * t.z * n;
      const custom = Math.abs(fz - rec.frec) > 1e-6;
      const c = [
        [custom ? fz : w.frec, custom || Math.abs(w.frec - fz) < 1e-6],
        [custom ? vc : w.vrec, custom || w.vrec === vc],
        [`${p3(w.fzmin)} - ${p3(w.fzmax)}`, near(w.fzmin, lo) && near(w.fzmax, hi)],
        [`${p3(w.vmin)} - ${p3(w.vmax)}`, near(w.vmin, vlo) && near(w.vmax, vhi)],
        [Math.round(n), near(n, rpm)],
        [Math.round(f), near(f, vf)]
      ];
      if (c.every(x => x[1])) ok++;
      h += `<tr><td>${ap}</td><td>${ae}</td>` + c.map(([v, good]) => `<td class="${good ? "" : "x"}">${v}</td>`).join("") + "</tr>";
    });
    $("sc").innerHTML = `<p><b>${ok} of ${t.tests.length}</b> rows match Seco within 1%. App values are shown.</p>` + h + "</table>";
    return;
  }
  let ok = 0;
  let h = "<table><tr><th>ap</th><th>ae</th><th>Seco Vc</th><th>App Vc</th><th>Seco fz</th><th>App fz</th></tr>";
  t.tests.forEach(([ap, ae, fz, vc, fx]) => {
    const w = fx ? win(t, ap, ae, fz) : win(t, ap, ae);
    const a = w.vrec === vc, b = fx || Math.abs(w.frec - fz) < 1e-6;
    if (a && b) ok++;
    h += `<tr><td>${ap}</td><td>${ae}</td><td>${vc}</td><td class="${a ? "" : "x"}">${w.vrec}</td><td>${fz}</td><td class="${b ? "" : "x"}">${fx ? fz : w.frec}</td></tr>`;
  });
  let g = `<p>Vc max against feed/tooth (Seco window, tolerance 1.5%):</p><table><tr><th>ap</th><th>ae</th><th>fz</th><th>Seco max</th><th>App max</th></tr>`;
  (t.ftests || []).forEach(([ap, ae, fz, v]) => {
    const m = win(t, ap, ae, fz).vmax, b = Math.abs(m / v - 1) < .015;
    g += `<tr><td>${ap}</td><td>${ae}</td><td>${fz}</td><td>${v}</td><td class="${b ? "" : "x"}">${p3(m)}</td></tr>`;
  });
  $("sc").innerHTML = `<p><b>${ok} of ${t.tests.length}</b> rows match Seco exactly.</p>` + h + "</table>" + g + "</table>";
};

updateTypeCounts();
filterTools();
