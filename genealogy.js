/* ==========================================================================
   Mathematics Genealogy Graph — Spandan Ghoshal
   Interactive multi-branch DAG (52 scholars, 13 multi-advisor splits)
   ========================================================================== */
(function () {
  "use strict";

  const NODES = [
    // Modern Statistics & ISI
    { id: "spandan", name: "Spandan Ghoshal", year: "Ph.D. Candidate", dates: "ISI Kolkata", inst: "Indian Statistical Institute, Kolkata", era: "modern", row: 22, col: 1.9,
      bio: "Doctoral researcher in Statistics at ISI Kolkata working on high-dimensional change-point detection, nonparametric two-sample testing, and random graph models.",
      advisors: ["ghosh"] },
    { id: "ghosh", name: "Anil Kumar Ghosh", year: "Ph.D. 2004", dates: "ISI Kolkata", inst: "Indian Statistical Institute, Kolkata", era: "modern", row: 21, col: 1.9,
      bio: "Professor at TSMU, ISI Kolkata. Known for nonparametric & robust statistics, discriminant analysis, nearest-neighbor classification, data depth, and HDLSS inference.",
      advisors: ["chaudhuri"] },
    { id: "chaudhuri", name: "Probal Chaudhuri", year: "Ph.D. 1988", dates: "b. 1963", inst: "University of California, Berkeley", era: "modern", row: 20, col: 1.9,
      bio: "Professor at TSMU, ISI Kolkata. Shanti Swarup Bhatnagar Prize & C. R. Rao Award laureate. Pioneer of geometric/spatial quantiles, SiZer (with Marron), nonparametric regression, and statistical genomics.",
      advisors: ["stone"] },
    { id: "stone", name: "Charles Joel Stone", year: "Ph.D. 1961", dates: "b. 1936", inst: "Stanford University", era: "modern", row: 19, col: 1.9,
      bio: "Professor at UC Berkeley & UCLA. Co-creator of CART (Classification and Regression Trees), optimal global rates of convergence for nonparametric regression, and polynomial spline estimation.",
      advisors: ["karlin"] },
    { id: "karlin", name: "Samuel Karlin", year: "Ph.D. 1947", dates: "1924–2007", inst: "Princeton University", era: "modern", row: 18, col: 1.9,
      bio: "National Medal of Science laureate (Stanford). Foundational work in total positivity, game theory, stochastic processes, population genetics, and Karlin–Altschul statistics (BLAST).",
      advisors: ["bochner"] },

    // 19th–20th Century Berlin & Göttingen Schools
    { id: "bochner", name: "Salomon Bochner", year: "Ph.D. 1921", dates: "1899–1982", inst: "University of Berlin", era: "analysis", row: 17, col: 1.9,
      bio: "Professor at Princeton & Rice. Known for Bochner's theorem (characteristic functions & positive-definite kernels), the Bochner integral, and harmonic analysis. Supervised by Erhard Schmidt with Issai Schur.",
      advisors: ["schur", "schmidt"] },

    // Right branch from Bochner: Schmidt -> Hilbert -> Lindemann -> Klein
    { id: "schmidt", name: "Erhard Schmidt", year: "Ph.D. 1905", dates: "1876–1959", inst: "University of Göttingen", era: "analysis", row: 16, col: 2.9,
      bio: "Co-founder of modern functional analysis. Famous for Gram–Schmidt orthogonalization, Hilbert–Schmidt operators, and the geometric theory of Hilbert spaces.",
      advisors: ["hilbert"] },
    { id: "hilbert", name: "David Hilbert", year: "Ph.D. 1885", dates: "1862–1943", inst: "University of Königsberg", era: "analysis", row: 15, col: 2.9,
      bio: "Introduced Hilbert spaces, Hilbert's 23 problems, invariant theory, axiomatization of geometry, and foundations of proof theory.",
      advisors: ["lindemann"] },
    { id: "lindemann", name: "Ferdinand von Lindemann", year: "Ph.D. 1873", dates: "1852–1939", inst: "University of Erlangen", era: "analysis", row: 14, col: 2.9,
      bio: "Proved in 1882 that π is transcendental (Lindemann–Weierstrass theorem), finally settling the ancient problem of squaring the circle.",
      advisors: ["klein"] },
    { id: "klein", name: "Felix Klein", year: "Ph.D. 1868", dates: "1849–1925", inst: "University of Bonn", era: "analysis", row: 13, col: 2.9,
      bio: "Formulated the Erlangen Program unifying geometry via group theory, discovered the Klein bottle, and built Göttingen into a world center of mathematics.",
      advisors: ["plucker", "lipschitz"] },

    // Left branch from Bochner: Issai Schur -> Frobenius & Fuchs -> Weierstrass & Kummer
    { id: "schur", name: "Issai Schur", year: "Ph.D. 1901", dates: "1875–1941", inst: "University of Berlin", era: "analysis", row: 12, col: 0.85,
      bio: "Known for Schur's lemma, Schur decomposition, Schur complement (central to multivariate statistics), and group representation theory. Jointly advised by Frobenius and Fuchs.",
      advisors: ["fuchs", "frobenius"] },
    { id: "lipschitz", name: "Rudolf Lipschitz", year: "Ph.D. 1853", dates: "1832–1903", inst: "University of Berlin", era: "analysis", row: 12, col: 3.4,
      bio: "Known for Lipschitz continuity, differential geometry, quadratic forms, and Lipschitz algebras. Advised by Dirichlet and Martin Ohm.",
      advisors: ["ohm", "dirichlet"] },

    { id: "fuchs", name: "Lazarus Immanuel Fuchs", year: "Ph.D. 1858", dates: "1833–1902", inst: "University of Berlin", era: "analysis", row: 11, col: 0.3,
      bio: "Pioneer in linear differential equations (Fuchsian differential equations, Fuchsian groups, Frobenius–Fuchs method). Advised by Ernst Kummer and Martin Ohm.",
      advisors: ["kummer", "ohm"] },
    { id: "frobenius", name: "Ferdinand G. Frobenius", year: "Ph.D. 1870", dates: "1849–1917", inst: "University of Berlin", era: "analysis", row: 11, col: 1.4,
      bio: "Founder of group character theory; famous for the Frobenius norm, Perron–Frobenius theorem, and Frobenius method. Advised by Weierstrass and Kummer.",
      advisors: ["kummer", "weierstrass"] },
    { id: "dirichlet", name: "P. G. Lejeune Dirichlet", year: "Hon. Ph.D. 1827", dates: "1805–1859", inst: "University of Bonn", era: "analysis", row: 11, col: 3.9,
      bio: "Gave the modern definition of a function, proved Fourier series convergence, founded analytic number theory, and lent his name to the Dirichlet distribution and Dirichlet process.",
      advisors: ["poisson", "fourier"] },

    { id: "kummer", name: "Ernst Eduard Kummer", year: "Ph.D. 1831", dates: "1810–1893", inst: "University of Halle", era: "analysis", row: 10, col: 0.2,
      bio: "Pioneered ideal numbers (paving the way for algebraic number theory and Fermat's Last Theorem), Kummer surfaces, and hypergeometric series.",
      advisors: ["scherk"] },
    { id: "weierstrass", name: "Karl Weierstrass", year: "1841", dates: "1815–1897", inst: "University of Münster", era: "analysis", row: 10, col: 1.3,
      bio: "\"Father of modern analysis.\" Formalized ε–δ limits, Bolzano–Weierstrass theorem, Stone–Weierstrass approximation, and elliptic functions.",
      advisors: ["gudermann"] },
    { id: "plucker", name: "Julius Plücker", year: "Ph.D. 1823", dates: "1801–1868", inst: "University of Marburg", era: "analysis", row: 10, col: 2.4,
      bio: "Pioneer of analytic and projective geometry (Plücker coordinates, Plücker formulas) and experimental physics (cathode rays).",
      advisors: ["gerling"] },
    { id: "poisson", name: "Siméon Denis Poisson", year: "1800", dates: "1781–1840", inst: "École Polytechnique", era: "classical", row: 10, col: 3.5,
      bio: "Poisson distribution, Poisson's equation, Poisson brackets, and probability theory. Mentored by both Laplace and Lagrange.",
      advisors: ["laplace", "lagrange"] },
    { id: "fourier", name: "Jean-Baptiste J. Fourier", year: "1795", dates: "1768–1830", inst: "École Normale Supérieure", era: "classical", row: 10, col: 4.6,
      bio: "Created Fourier series and the Fourier transform to solve the heat equation, transforming analysis, probability (characteristic functions), and physics.",
      advisors: ["lagrange"] },

    { id: "scherk", name: "Heinrich Ferdinand Scherk", year: "Ph.D. 1823", dates: "1798–1885", inst: "University of Berlin", era: "analysis", row: 9, col: 0.1,
      bio: "German mathematician known for Scherk's minimal surface and prime number distribution. Advised by Friedrich Bessel and Heinrich Brandes.",
      advisors: ["bessel", "brandes"] },
    { id: "ohm", name: "Martin Ohm", year: "Ph.D. 1811", dates: "1792–1872", inst: "University of Erlangen", era: "analysis", row: 9, col: 2.3,
      bio: "Professor at Berlin who axiomatized algebra and coined the term \"golden section\" (goldene Schnitt); younger brother of physicist Georg Simon Ohm.",
      advisors: ["langsdorf"] },
    { id: "laplace", name: "Pierre-Simon Laplace", year: "1769", dates: "1749–1827", inst: "Paris", era: "classical", row: 9, col: 3.4,
      bio: "Author of Théorie analytique des probabilités. Pioneered Bayesian inference, the Laplace transform, the Central Limit Theorem, and celestial mechanics.",
      advisors: ["dalembert"] },
    { id: "lagrange", name: "Joseph-Louis Lagrange", year: "1754", dates: "1736–1813", inst: "Turin", era: "classical", row: 9, col: 4.5,
      bio: "Lagrangian mechanics, calculus of variations, Lagrange multipliers, number theory, and early group theory.",
      advisors: ["euler"] },

    { id: "bessel", name: "Friedrich Wilhelm Bessel", year: "Ph.D. 1810", dates: "1784–1846", inst: "University of Göttingen", era: "classical", row: 8, col: 0.1,
      bio: "Famous for Bessel functions, Bessel's correction (n − 1 in sample variance), Bessel's inequality, and the first measurement of stellar parallax.",
      advisors: ["gauss"] },
    { id: "gudermann", name: "Christoph Gudermann", year: "Ph.D. 1820", dates: "1798–1852", inst: "University of Göttingen", era: "analysis", row: 8, col: 1.2,
      bio: "German mathematician who introduced the Gudermannian function and mentored Karl Weierstrass at Münster.",
      advisors: ["gauss"] },
    { id: "gerling", name: "Christian Ludwig Gerling", year: "Ph.D. 1812", dates: "1788–1864", inst: "University of Göttingen", era: "analysis", row: 8, col: 2.3,
      bio: "Physicist, astronomer, and mathematician at Marburg who led the geodetic triangulation of Hesse with Gauss.",
      advisors: ["gauss"] },
    { id: "dalembert", name: "Jean le Rond d'Alembert", year: "1738", dates: "1717–1783", inst: "Paris", era: "classical", row: 8, col: 3.4,
      bio: "1D wave equation, d'Alembert's principle in mechanics, ratio test for series, and co-editor of the Enlightenment Encyclopédie.",
      advisors: [] },
    { id: "euler", name: "Leonhard Euler", year: "1726", dates: "1707–1783", inst: "University of Basel", era: "classical", row: 8, col: 4.5,
      bio: "Most prolific mathematician in history. Founded graph theory & topology, standardized f(x), e, i, Σ, and transformed analysis, number theory, and mechanics.",
      advisors: ["johann_bernoulli"] },

    // Classical 18th c.
    { id: "gauss", name: "Carl Friedrich Gauss", year: "Ph.D. 1799", dates: "1777–1855", inst: "University of Helmstedt", era: "classical", row: 7, col: 1.2,
      bio: "\"Prince of Mathematicians.\" Gaussian distribution, method of least squares, Fundamental Theorem of Algebra, Disquisitiones Arithmeticae, and differential geometry. Reached via 4 distinct branches in this graph.",
      advisors: ["pfaff"] },
    { id: "johann_bernoulli", name: "Johann Bernoulli", year: "1694", dates: "1667–1748", inst: "University of Basel", era: "roots", row: 7, col: 4.5,
      bio: "Master of early calculus; posed the brachistochrone problem, discovered L'Hôpital's rule, and mentored Leonhard Euler.",
      advisors: ["jacob_bernoulli"] },

    { id: "brandes", name: "Heinrich Wilhelm Brandes", year: "Ph.D. 1800", dates: "1777–1834", inst: "University of Göttingen", era: "classical", row: 6, col: 0.1,
      bio: "German physicist, mathematician, and meteorologist who drew the first synoptic weather maps. Advised by Kästner and Lichtenberg.",
      advisors: ["lichtenberg", "kastner"] },
    { id: "pfaff", name: "Johann Friedrich Pfaff", year: "Ph.D. 1786", dates: "1765–1825", inst: "University of Göttingen", era: "classical", row: 6, col: 1.2,
      bio: "Leading German mathematician of his era; introduced Pfaffian systems and Pfaffians in PDEs and linear algebra.",
      advisors: ["kastner"] },
    { id: "langsdorf", name: "K. C. von Langsdorf", year: "Ph.D. 1781", dates: "1757–1834", inst: "University of Erfurt", era: "classical", row: 6, col: 2.3,
      bio: "German mathematician, naturalist, and engineer at Erlangen and Heidelberg who advised Martin Ohm.",
      advisors: ["kastner"] },
    { id: "jacob_bernoulli", name: "Jacob Bernoulli", year: "1684", dates: "1655–1705", inst: "University of Basel", era: "roots", row: 6, col: 4.5,
      bio: "Author of Ars Conjectandi. Proved the first Law of Large Numbers, introduced the Bernoulli distribution, Bernoulli numbers, and discovered the constant e.",
      advisors: ["leibniz"] },

    { id: "lichtenberg", name: "Georg C. Lichtenberg", year: "1767", dates: "1742–1799", inst: "University of Göttingen", era: "classical", row: 5, col: 0.1,
      bio: "First professor of experimental physics in Germany; discovered Lichtenberg figures (early fractals) and standardized ISO paper aspect ratio (√2).",
      advisors: [] },
    { id: "kastner", name: "Abraham G. Kästner", year: "Ph.D. 1739", dates: "1719–1800", inst: "University of Leipzig", era: "classical", row: 5, col: 1.6,
      bio: "Professor at Göttingen; authored influential textbooks and a four-volume history of mathematics. Major convergence hub advising Pfaff, Langsdorf, and Brandes.",
      advisors: ["hausen"] },
    { id: "leibniz", name: "Gottfried Wilhelm Leibniz", year: "1666", dates: "1646–1716", inst: "University of Altdorf", era: "roots", row: 5, col: 3.7,
      bio: "Co-inventor of calculus (dx, ∫), binary arithmetic, and symbolic logic. Triple-advisor split connecting Leipzig philosophy, Jena mathematics, and Dutch Cartesian geometry.",
      advisors: ["thomasius", "weigel", "huygens"] },

    // Baroque, Leiden & Leipzig Roots
    { id: "hausen", name: "Christian August Hausen", year: "Ph.D. 1713", dates: "1693–1743", inst: "Univ. of Halle-Wittenberg", era: "roots", row: 4, col: 1.6,
      bio: "German mathematician and physicist at Leipzig known for early electrostatic generators. Advised by Wichmannshausen and Planer.",
      advisors: ["wichmannshausen", "planer"] },
    { id: "huygens", name: "Christiaan Huygens", year: "1655", dates: "1629–1695", inst: "University of Angers", era: "roots", row: 4, col: 4.9,
      bio: "Wrote the first printed treatise on probability theory (1657), wave theory of light, pendulum clock, Saturn's rings, and tutored Leibniz in Paris.",
      advisors: ["vanschooten"] },

    { id: "wichmannshausen", name: "J. C. Wichmannshausen", year: "M.A. 1685", dates: "1663–1727", inst: "University of Leipzig", era: "roots", row: 3, col: 1.1,
      bio: "German philosopher, philologist, and scholar at Wittenberg.",
      advisors: ["mencke"] },
    { id: "planer", name: "Johann Andreas Planer", year: "1686", dates: "1665–1714", inst: "University of Wittenberg", era: "roots", row: 3, col: 2.2,
      bio: "Professor of mathematics at Wittenberg; co-advisor to Christian August Hausen.",
      advisors: [] },
    { id: "vanschooten", name: "Frans van Schooten, Jr.", year: "1635", dates: "1615–1660", inst: "Leiden University", era: "roots", row: 3, col: 4.9,
      bio: "Dutch mathematician at Leiden who translated and expanded Descartes' La Géométrie, spreading analytic geometry across Europe.",
      advisors: ["golius"] },

    { id: "mencke", name: "Otto Mencke", year: "Ph.D. 1665", dates: "1644–1707", inst: "University of Leipzig", era: "roots", row: 2, col: 1.1,
      bio: "Founded Acta Eruditorum (1682), Germany's first scientific journal—where Leibniz published his calculus.",
      advisors: ["thomasius"] },
    { id: "golius", name: "Jacobus Golius", year: "1624", dates: "1596–1667", inst: "Leiden University", era: "roots", row: 2, col: 4.9,
      bio: "Dutch mathematician, astronomer, and orientalist at Leiden who brought classical Arabic mathematical manuscripts (including Apollonius) to Europe.",
      advisors: ["w_snellius"] },

    { id: "thomasius", name: "Jakob Thomasius", year: "M.A. 1643", dates: "1622–1684", inst: "University of Leipzig", era: "roots", row: 1, col: 1.6,
      bio: "Founding figure in the history of philosophy at Leipzig; taught both Otto Mencke and Gottfried Wilhelm Leibniz.",
      advisors: ["friedrich_leibniz"] },
    { id: "weigel", name: "Erhard Weigel", year: "Ph.D. 1650", dates: "1625–1699", inst: "University of Leipzig", era: "roots", row: 1, col: 3.2,
      bio: "Mathematician, astronomer, and educational reformer at Jena who mentored Leibniz.",
      advisors: ["muller"] },
    { id: "w_snellius", name: "Willebrord Snellius", year: "1608", dates: "1580–1626", inst: "Leiden University", era: "roots", row: 1, col: 4.9,
      bio: "Famous for Snell's law of optical refraction and modern triangulation in geodesy. Advised by Ludolph van Ceulen and his father Rudolph Snellius.",
      advisors: ["rudolph_snellius", "van_ceulen"] },

    { id: "friedrich_leibniz", name: "Friedrich Leibniz", year: "M.A. 1622", dates: "1597–1652", inst: "University of Leipzig", era: "roots", row: 0, col: 1.6,
      bio: "Professor of moral philosophy at the University of Leipzig and father of Gottfried Wilhelm Leibniz.",
      advisors: [] },
    { id: "muller", name: "Philipp Müller", year: "M.A. 1604", dates: "1585–1659", inst: "University of Leipzig", era: "roots", row: 0, col: 3.2,
      bio: "Professor of mathematics and medicine at the University of Leipzig.",
      advisors: ["meurer"] },
    { id: "rudolph_snellius", name: "Rudolph Snellius", year: "1572", dates: "1546–1613", inst: "University of Marburg", era: "roots", row: 0, col: 4.35,
      bio: "Professor of mathematics at Leiden University and father of Willebrord Snellius.",
      advisors: [] },
    { id: "van_ceulen", name: "Ludolph van Ceulen", year: "1600", dates: "1540–1610", inst: "Leiden University", era: "roots", row: 0, col: 5.45,
      bio: "German-Dutch mathematician who famously computed π to 35 decimal places (the \"Ludolphine number\").",
      advisors: [] },

    // Pre-1600 Copernicus Spine
    { id: "meurer", name: "Christoph Meurer", year: "M.A. 1582", dates: "1558–1616", inst: "University of Leipzig", era: "roots", row: -1, col: 3.2,
      bio: "German mathematician, physician, and professor at the University of Leipzig.",
      advisors: ["steinmetz"] },
    { id: "steinmetz", name: "Moritz V. Steinmetz", year: "M.A. 1550", dates: "1529–1584", inst: "University of Leipzig", era: "roots", row: -2, col: 3.2,
      bio: "German mathematician, astronomer, and physician at Leipzig.",
      advisors: ["rheticus"] },
    { id: "rheticus", name: "Georg Joachim Rheticus", year: "M.A. 1536", dates: "1514–1574", inst: "University of Wittenberg", era: "roots", row: -3, col: 3.2,
      bio: "Produced landmark trigonometric tables and was the devoted disciple who published Copernicus's heliocentric theory.",
      advisors: ["copernicus"] },
    { id: "copernicus", name: "Nicolaus Copernicus", year: "1499", dates: "1473–1543", inst: "Univ. of Bologna / Ferrara", era: "roots", row: -4, col: 3.2,
      bio: "Renaissance polymath who formulated the heliocentric model of the solar system, launching the Scientific Revolution.",
      advisors: [] }
  ];

  const ERA_STYLES = {
    modern:    { color: "var(--accent)", label: "Modern Statistics & ISI" },
    analysis:  { color: "var(--moss)", label: "Berlin & Göttingen (19th–20th c.)" },
    classical: { color: "var(--gold)", label: "Classical & French School" },
    roots:     { color: "var(--ink-soft)", label: "Leiden, Leipzig & Renaissance" }
  };

  const svg = document.getElementById("mgpSvg");
  if (!svg) return;

  const nodeMap = new Map(NODES.map(n => [n.id, n]));
  const studentsMap = new Map(NODES.map(n => [n.id, []]));
  NODES.forEach(n => {
    n.advisors.forEach(advId => {
      if (studentsMap.has(advId)) studentsMap.get(advId).push(n.id);
    });
  });

  // Compute shortest/longest distances and exact distinct path counts from "spandan"
  const minDist = new Map();
  const maxDist = new Map();
  const pathCounts = new Map();

  (function computeMetrics() {
    minDist.set("spandan", 0);
    maxDist.set("spandan", 0);
    const queue = ["spandan"];
    while (queue.length > 0) {
      const curr = queue.shift();
      const cMin = minDist.get(curr);
      const cMax = maxDist.get(curr);
      for (const adv of nodeMap.get(curr).advisors) {
        const prevMin = minDist.has(adv) ? minDist.get(adv) : Infinity;
        const prevMax = maxDist.has(adv) ? maxDist.get(adv) : -1;
        let changed = false;
        if (cMin + 1 < prevMin) { minDist.set(adv, cMin + 1); changed = true; }
        if (cMax + 1 > prevMax) { maxDist.set(adv, cMax + 1); changed = true; }
        if (changed) queue.push(adv);
      }
    }

    const memoCount = new Map();
    function countPaths(curr, target) {
      if (curr === target) return 1;
      const key = curr + "|" + target;
      if (memoCount.has(key)) return memoCount.get(key);
      let total = 0;
      for (const adv of nodeMap.get(curr).advisors) {
        total += countPaths(adv, target);
      }
      memoCount.set(key, total);
      return total;
    }
    NODES.forEach(n => pathCounts.set(n.id, countPaths("spandan", n.id)));
  })();

  function getPathsBetween(startId, targetId) {
    const memo = new Map();
    function dfs(curr) {
      if (curr === targetId) return { reaches: true, nodes: new Set([curr]), edges: new Set() };
      if (memo.has(curr)) return memo.get(curr);
      let reaches = false;
      const nodes = new Set();
      const edges = new Set();
      for (const adv of nodeMap.get(curr).advisors) {
        const res = dfs(adv);
        if (res.reaches) {
          reaches = true;
          nodes.add(curr);
          res.nodes.forEach(x => nodes.add(x));
          edges.add(adv + "->" + curr);
          res.edges.forEach(e => edges.add(e));
        }
      }
      const out = { reaches, nodes, edges };
      memo.set(curr, out);
      return out;
    }
    return dfs(startId);
  }

  // Layout geometry
  const NODE_W = 204;
  const NODE_H = 56;
  const COL_GAP = 230;
  const ROW_GAP = 88;
  const PAD_X = 36;
  const PAD_Y = 34;
  const MIN_ROW = -4;
  const MAX_ROW = 22;

  function getPos(n) {
    return {
      x: PAD_X + n.col * COL_GAP,
      y: PAD_Y + (n.row - MIN_ROW) * ROW_GAP
    };
  }

  const SVG_W = PAD_X * 2 + 5.45 * COL_GAP + NODE_W;
  const SVG_H = PAD_Y * 2 + (MAX_ROW - MIN_ROW) * ROW_GAP + NODE_H;
  const svgNS = "http://www.w3.org/2000/svg";
  let zoom = 0.72;
  let showingSplits = false;

  function el(tag, attrs) {
    const e = document.createElementNS(svgNS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    }
    return e;
  }

  function applyZoom() {
    svg.setAttribute("width", Math.round(SVG_W * zoom));
    svg.setAttribute("height", Math.round(SVG_H * zoom));
    const lbl = document.getElementById("mgpZoomLabel");
    if (lbl) lbl.textContent = Math.round(zoom * 100) + "%";
  }

  function renderGraph() {
    svg.innerHTML = "";
    svg.setAttribute("viewBox", `0 0 ${SVG_W} ${SVG_H}`);
    applyZoom();

    const defs = el("defs");
    const marker = el("marker", {
      id: "mgp-arrow", viewBox: "0 0 10 10", refX: "8", refY: "5",
      markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse"
    });
    marker.appendChild(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--ink-faint)" }));
    defs.appendChild(marker);

    const markerHi = el("marker", {
      id: "mgp-arrow-hi", viewBox: "0 0 10 10", refX: "8", refY: "5",
      markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse"
    });
    markerHi.appendChild(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--accent)" }));
    defs.appendChild(markerHi);

    const markerSplit = el("marker", {
      id: "mgp-arrow-split", viewBox: "0 0 10 10", refX: "8", refY: "5",
      markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse"
    });
    markerSplit.appendChild(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--gold)" }));
    defs.appendChild(markerSplit);
    svg.appendChild(defs);

    const edgeLayer = el("g", { id: "mgpEdgeLayer" });
    NODES.forEach(student => {
      const sPos = getPos(student);
      const advCount = student.advisors.length;
      student.advisors.forEach((advId, idx) => {
        const adv = nodeMap.get(advId);
        if (!adv) return;
        const aPos = getPos(adv);
        const ax = aPos.x + NODE_W / 2;
        const ay = aPos.y + NODE_H;
        const portOffset = advCount > 1 ? ((idx / (advCount - 1)) - 0.5) * 44 : 0;
        const sx = sPos.x + NODE_W / 2 + portOffset;
        const sy = sPos.y;
        const midY = (ay + sy) / 2;
        const d = `M ${ax} ${ay} C ${ax} ${midY}, ${sx} ${midY}, ${sx} ${sy - 2}`;
        edgeLayer.appendChild(el("path", {
          d,
          class: "mgp-edge",
          "data-edge": advId + "->" + student.id,
          stroke: "var(--rule)",
          "stroke-width": "1.75",
          "marker-end": "url(#mgp-arrow)"
        }));
      });
    });
    svg.appendChild(edgeLayer);

    const nodeLayer = el("g", { id: "mgpNodeLayer" });
    NODES.forEach(n => {
      const pos = getPos(n);
      const g = el("g", {
        class: "mgp-node",
        "data-id": n.id,
        transform: `translate(${pos.x}, ${pos.y})`
      });

      const eraColor = ERA_STYLES[n.era].color;
      const isRoot = n.id === "spandan";
      const isSplit = n.advisors.length >= 2;

      g.appendChild(el("rect", {
        class: "mgp-node-rect",
        width: NODE_W,
        height: NODE_H,
        rx: 7,
        fill: isRoot ? "var(--accent)" : "var(--paper-raised)",
        stroke: eraColor,
        "stroke-width": isRoot ? "2.4" : "1.4"
      }));

      if (!isRoot) {
        g.appendChild(el("rect", {
          x: 0, y: 0, width: 5, height: NODE_H, rx: 2,
          fill: eraColor
        }));
      }

      const nameText = el("text", {
        x: isRoot ? NODE_W / 2 : 14,
        y: 24,
        "text-anchor": isRoot ? "middle" : "start",
        fill: isRoot ? "var(--paper-raised)" : "var(--ink)",
        "font-family": "var(--font-display)",
        "font-size": "13.5",
        "font-weight": "600"
      });
      nameText.textContent = n.name;
      g.appendChild(nameText);

      const subText = el("text", {
        x: isRoot ? NODE_W / 2 : 14,
        y: 42,
        "text-anchor": isRoot ? "middle" : "start",
        fill: isRoot ? "var(--paper-raised)" : "var(--ink-soft)",
        "font-family": "var(--font-ui)",
        "font-size": "11.5",
        opacity: isRoot ? "0.92" : "1"
      });
      const dist = minDist.get(n.id);
      subText.textContent = isRoot ? "ISI Kolkata · Start" : `${n.year} · Gen +${dist}`;
      g.appendChild(subText);

      if (isSplit) {
        const bx = NODE_W - 28;
        const by = -9;
        g.appendChild(el("rect", {
          x: bx, y: by, width: 26, height: 18, rx: 9,
          fill: "var(--paper-raised)",
          stroke: "var(--gold)",
          "stroke-width": "1.5"
        }));
        const bText = el("text", {
          x: bx + 13, y: by + 13,
          "text-anchor": "middle",
          fill: "var(--gold)",
          "font-family": "var(--font-ui)",
          "font-size": "11.5",
          "font-weight": "700"
        });
        bText.textContent = String(n.advisors.length);
        g.appendChild(bText);
      }

      g.addEventListener("click", () => {
        showingSplits = false;
        updateSplitsBtn();
        selectNode(n.id, true);
      });
      nodeLayer.appendChild(g);
    });
    svg.appendChild(nodeLayer);
  }

  function updateSplitsBtn() {
    const btn = document.getElementById("mgpSplitsBtn");
    if (!btn) return;
    btn.classList.toggle("is-active", showingSplits);
  }

  function highlightMultiAdvisorSplits() {
    showingSplits = !showingSplits;
    updateSplitsBtn();
    if (!showingSplits) {
      selectNode("spandan", false);
      return;
    }

    const splitNodes = new Set(NODES.filter(n => n.advisors.length >= 2).map(n => n.id));
    const splitEdges = new Set();
    NODES.forEach(n => {
      if (n.advisors.length >= 2) {
        n.advisors.forEach(a => {
          splitNodes.add(a);
          splitEdges.add(a + "->" + n.id);
        });
      }
    });

    svg.querySelectorAll(".mgp-node").forEach(g => {
      const gid = g.getAttribute("data-id");
      const isHub = nodeMap.get(gid).advisors.length >= 2;
      if (splitNodes.has(gid)) {
        g.classList.remove("is-dimmed");
        g.querySelector(".mgp-node-rect").setAttribute("stroke-width", isHub ? "2.8" : "1.8");
      } else {
        g.classList.add("is-dimmed");
      }
    });

    svg.querySelectorAll(".mgp-edge").forEach(p => {
      const eid = p.getAttribute("data-edge");
      if (splitEdges.has(eid)) {
        p.classList.remove("is-dimmed");
        p.classList.add("is-highlighted");
        p.setAttribute("stroke", "var(--gold)");
        p.setAttribute("marker-end", "url(#mgp-arrow-split)");
      } else {
        p.classList.add("is-dimmed");
        p.classList.remove("is-highlighted");
        p.setAttribute("stroke", "var(--rule)");
        p.setAttribute("marker-end", "url(#mgp-arrow)");
      }
    });
  }

  function selectNode(id, scrollIntoView) {
    const n = nodeMap.get(id);
    if (!n) return;

    const highlight = id === "spandan" ? null : getPathsBetween("spandan", id);

    svg.querySelectorAll(".mgp-node").forEach(g => {
      const gid = g.getAttribute("data-id");
      const rect = g.querySelector(".mgp-node-rect");
      if (!highlight) {
        g.classList.remove("is-dimmed");
        rect.setAttribute("stroke-width", gid === "spandan" ? "2.4" : "1.4");
      } else if (highlight.nodes.has(gid)) {
        g.classList.remove("is-dimmed");
        rect.setAttribute("stroke-width", gid === id || gid === "spandan" ? "2.8" : "2");
      } else {
        g.classList.add("is-dimmed");
        rect.setAttribute("stroke-width", "1.4");
      }
    });

    svg.querySelectorAll(".mgp-edge").forEach(p => {
      const eid = p.getAttribute("data-edge");
      if (!highlight) {
        p.classList.remove("is-dimmed", "is-highlighted");
        p.setAttribute("stroke", "var(--rule)");
        p.setAttribute("marker-end", "url(#mgp-arrow)");
      } else if (highlight.edges.has(eid)) {
        p.classList.remove("is-dimmed");
        p.classList.add("is-highlighted");
        p.setAttribute("stroke", "var(--accent)");
        p.setAttribute("marker-end", "url(#mgp-arrow-hi)");
      } else {
        p.classList.add("is-dimmed");
        p.classList.remove("is-highlighted");
        p.setAttribute("stroke", "var(--rule)");
        p.setAttribute("marker-end", "url(#mgp-arrow)");
      }
    });

    document.querySelectorAll(".mgp-pill").forEach(btn => {
      btn.classList.toggle("is-active", btn.getAttribute("data-target") === id);
    });

    const era = ERA_STYLES[n.era];
    const eraEl = document.getElementById("mgpDetailEra");
    eraEl.textContent = era.label;
    eraEl.style.color = era.color;
    eraEl.style.borderColor = era.color;

    document.getElementById("mgpDetailName").textContent = n.name;
    document.getElementById("mgpDetailDates").textContent = `${n.dates} · ${n.year}`;
    document.getElementById("mgpDetailInst").textContent = n.inst;

    const dMin = minDist.get(id);
    const dMax = maxDist.get(id);
    const pCount = pathCounts.get(id);
    if (id === "spandan") {
      document.getElementById("mgpDetailDist").textContent = "0 (Starting node)";
    } else {
      const genPart = dMin === dMax ? `${dMin} generation${dMin > 1 ? "s" : ""} above` : `${dMin}–${dMax} generations above`;
      document.getElementById("mgpDetailDist").textContent = `${genPart} · ${pCount} distinct path${pCount > 1 ? "s" : ""}`;
    }

    document.getElementById("mgpDetailBio").textContent = n.bio;

    const advContainer = document.getElementById("mgpDetailAdvisors");
    advContainer.innerHTML = "";
    if (n.advisors.length === 0) {
      advContainer.innerHTML = `<span class="mgp-empty">Root ancestor in this graph</span>`;
    } else {
      n.advisors.forEach(aid => {
        const a = nodeMap.get(aid);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "mgp-link-chip";
        b.textContent = a.name;
        b.onclick = () => { showingSplits = false; updateSplitsBtn(); selectNode(aid, true); };
        advContainer.appendChild(b);
      });
    }

    const stuContainer = document.getElementById("mgpDetailStudents");
    stuContainer.innerHTML = "";
    const stus = studentsMap.get(id) || [];
    if (stus.length === 0) {
      stuContainer.innerHTML = `<span class="mgp-empty">Current generation</span>`;
    } else {
      stus.forEach(sid => {
        const s = nodeMap.get(sid);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "mgp-link-chip";
        b.textContent = s.name;
        b.onclick = () => { showingSplits = false; updateSplitsBtn(); selectNode(sid, true); };
        stuContainer.appendChild(b);
      });
    }

    const pathBox = document.getElementById("mgpPathBox");
    const pathText = document.getElementById("mgpPathText");
    if (highlight && id !== "spandan") {
      pathBox.hidden = false;
      pathText.textContent = `${pCount} distinct ancestry path${pCount > 1 ? "s" : ""} connecting Spandan Ghoshal to ${n.name}, spanning ${highlight.nodes.size} scholars and ${highlight.edges.size} advisor–student links.`;
    } else {
      pathBox.hidden = true;
    }

    if (scrollIntoView) {
      const scroller = document.getElementById("mgpScroll");
      const pos = getPos(n);
      const cx = (pos.x + NODE_W / 2) * zoom;
      const cy = (pos.y + NODE_H / 2) * zoom;
      scroller.scrollTo({
        left: Math.max(0, cx - scroller.clientWidth / 2),
        top: Math.max(0, cy - scroller.clientHeight / 2),
        behavior: "smooth"
      });
    }
  }

  // Bind UI controls
  document.getElementById("mgpZoomIn").onclick = () => { zoom = Math.min(1.35, zoom + 0.1); applyZoom(); };
  document.getElementById("mgpZoomOut").onclick = () => { zoom = Math.max(0.38, zoom - 0.1); applyZoom(); };
  document.getElementById("mgpFit").onclick = () => {
    const scroller = document.getElementById("mgpScroll");
    zoom = Math.max(0.4, Math.min(0.95, (scroller.clientWidth - 36) / SVG_W));
    applyZoom();
  };
  document.getElementById("mgpSplitsBtn").onclick = highlightMultiAdvisorSplits;
  document.getElementById("mgpResetBtn").onclick = () => {
    showingSplits = false;
    updateSplitsBtn();
    document.getElementById("mgpSearch").value = "";
    selectNode("spandan", true);
  };

  document.querySelectorAll(".mgp-pill").forEach(btn => {
    btn.onclick = () => {
      showingSplits = false;
      updateSplitsBtn();
      selectNode(btn.getAttribute("data-target"), true);
    };
  });

  document.getElementById("mgpSearch").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    showingSplits = false;
    updateSplitsBtn();
    if (!q) { selectNode("spandan", false); return; }
    const match = NODES.find(n => n.name.toLowerCase().includes(q));
    if (match) selectNode(match.id, true);
  });

  // Init
  renderGraph();
  const scroller = document.getElementById("mgpScroll");
  zoom = Math.max(0.45, Math.min(0.75, (scroller.clientWidth - 36) / SVG_W));
  applyZoom();
  selectNode("spandan", true);
})();
