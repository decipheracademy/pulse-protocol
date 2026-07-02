// ============ PULSE PROTOCOL — GAME DATA ============
// Sudoku grids verified unique-solution via solver. Ciphers verified by decode-check.
// Spot-the-difference hit zones are percentage-based [x%, y%, w%, h%] bounding boxes.

// Individual grade -> band mapping. Each band's puzzle content is shared by its 2 grades,
// but grade selection is presented as 12 separate buttons, not 6 paired "band" cards.
const GRADES = [
  { grade: "Grade 1",  bandIdx: 0 },
  { grade: "Grade 2",  bandIdx: 0 },
  { grade: "Grade 3",  bandIdx: 1 },
  { grade: "Grade 4",  bandIdx: 1 },
  { grade: "Grade 5",  bandIdx: 2 },
  { grade: "Grade 6",  bandIdx: 2 },
  { grade: "Grade 7",  bandIdx: 3 },
  { grade: "Grade 8",  bandIdx: 3 },
  { grade: "Grade 9",  bandIdx: 4 },
  { grade: "Grade 10", bandIdx: 4 },
  { grade: "Grade 11", bandIdx: 5 },
  { grade: "Grade 12", bandIdx: 5 }
];

const BANDS = [
  {
    id: 1, grades: "Grade 1 & 2",
    sudoku: {
      size: 4, box: [2,2],
      puzzle:   [[1,0,3,4],[3,4,0,2],[0,1,4,3],[4,3,2,0]],
      solution: [[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]]
    },
    spot: {
      imgA: "assets/images/band1_a.jpg", imgB: "assets/images/band1_b.jpg",
      hits: [
        {label:"Teddy bear", box:[58,35,16,26]},
        {label:"Lamp shade color", box:[86,14,12,22]},
        {label:"Picture frame", box:[68,0,17,16]},
        {label:"Rug pattern", box:[6,74,42,26]},
        {label:"Window star sticker", box:[14,4,26,28]}
      ]
    },
    cipher: {
      symbolsVisible: true, hideAfter: null, revealWindow: null,
      key: [["▲","I"],["●","T"]],
      decoys: [["◆","A"],["✿","D"],["☀","F"],["♥","G"],["♦","M"],["⬟","B"]],
      words: [["▲","●"]],
      answer: "IT"
    }
  },
  {
    id: 2, grades: "Grade 3 & 4",
    sudoku: {
      size: 4, box: [2,2],
      puzzle:   [[4,3,0,1],[1,0,3,0],[0,1,0,3],[3,0,1,0]],
      solution: [[4,3,2,1],[1,2,3,4],[2,1,4,3],[3,4,1,2]]
    },
    spot: {
      imgA: "assets/images/band2_a.jpg", imgB: "assets/images/band2_b.jpg",
      hits: [
        {label:"Swing frame color", box:[18,4,32,34]},
        {label:"Boy's shirt color", box:[27,34,15,22]},
        {label:"Bird on branch", box:[10,0,16,16]},
        {label:"Ball color", box:[66,68,14,26]},
        {label:"Seesaw handle color", box:[76,44,18,22]}
      ]
    },
    cipher: {
      symbolsVisible: true, hideAfter: null, revealWindow: null,
      key: [["♦","C"],["⬟","L"],["✦","O"],["■","S"],["♥","E"],["✚","Y"]],
      decoys: [["◐","B"],["☂","D"]],
      words: [["♦","⬟","✦","■","♥","⬟","✚"]],
      answer: "CLOSELY"
    }
  },
  {
    id: 3, grades: "Grade 5 & 6",
    sudoku: {
      size: 4, box: [2,2],
      puzzle:   [[2,4,1,0],[0,1,0,2],[0,2,0,1],[1,0,2,0]],
      solution: [[2,4,1,3],[3,1,4,2],[4,2,3,1],[1,3,2,4]]
    },
    spot: {
      imgA: "assets/images/band3_a.jpg", imgB: "assets/images/band3_b.jpg",
      hits: [
        {label:"Chalkboard text", box:[27,14,36,32]},
        {label:"Curtain color", box:[80,0,20,60]},
        {label:"Clock hands", box:[13,0,12,15]},
        {label:"Notebook (front-right desk)", box:[64,58,20,24]},
        {label:"Book on middle desk", box:[33,53,18,18]}
      ]
    },
    cipher: {
      symbolsVisible: true, hideAfter: null, revealWindow: null,
      key: [["▲","W"],["⬟","A"],["◆","S"],["✿","H"],["☀","E"],["♦","R"]],
      decoys: [["●","M"],["☂","P"]],
      words: [["▲","⬟","◆"],["✿","☀","♦","☀"]],
      answer: "WAS HERE"
    }
  },
  {
    id: 4, grades: "Grade 7 & 8",
    sudoku: {
      size: 6, box: [2,3],
      puzzle:   [[1,2,3,4,5,0],[4,5,0,0,0,0],[0,3,1,5,0,4],[5,0,0,2,0,1],[3,0,0,0,0,5],[0,0,0,3,1,0]],
      solution: [[1,2,3,4,5,6],[4,5,6,1,2,3],[2,3,1,5,6,4],[5,6,4,2,3,1],[3,1,2,6,4,5],[6,4,5,3,1,2]]
    },
    spot: {
      imgA: "assets/images/band4_a.jpg", imgB: "assets/images/band4_b.jpg",
      hits: [
        {label:"Man's shirt color", box:[23,44,12,32]},
        {label:"Shop sign text", box:[69,4,20,16]},
        {label:"Umbrella added", box:[77,18,20,28]},
        {label:"Bicycle basket", box:[35,44,14,22]},
        {label:"Second cyclist (background)", box:[37,14,14,22]},
        {label:"Fruit crate arrangement", box:[61,54,18,28]},
        {label:"Tea shop awning shade", box:[87,0,13,20]},
        {label:"Cloud shape", box:[19,0,22,12]}
      ]
    },
    cipher: {
      symbolsVisible: false, hideAfter: 20, revealWindow: 10,
      key: [["☁","T"],["☀","H"],["◈","A"],["✶","N"],["♪","Y"],["☼","O"],["●","U"],["◆","I"],["◐","K"]],
      decoys: [["♦","B"],["✿","D"],["⬟","F"]],
      words: [["☁","☀","◈","✶"],["♪","☼","●"],["☁","☀","◆","✶","◐"]],
      answer: "THAN YOU THINK"
    }
  },
  {
    id: 5, grades: "Grade 9 & 10",
    sudoku: {
      size: 6, box: [2,3],
      puzzle:   [[0,0,1,5,2,0],[0,0,0,3,0,1],[6,1,0,0,0,5],[0,4,0,6,0,0],[0,0,6,0,0,0],[4,5,0,0,0,6]],
      solution: [[3,6,1,5,2,4],[5,2,4,3,6,1],[6,1,3,2,4,5],[2,4,5,6,1,3],[1,3,6,4,5,2],[4,5,2,1,3,6]]
    },
    spot: {
      imgA: "assets/images/band5_a.jpg", imgB: "assets/images/band5_b.jpg",
      hits: [
        {label:"Window blinds", box:[0,0,26,42]},
        {label:"Woman's jacket color", box:[47,14,13,32]},
        {label:"Whiteboard text line", box:[57,4,22,28]},
        {label:"Clock hands", box:[79,0,12,16]},
        {label:"File cabinet drawer", box:[87,34,13,38]},
        {label:"Desk paper stack", box:[57,58,18,32]},
        {label:"Coffee mug", box:[59,78,12,18]},
        {label:"Desk lamp", box:[81,52,15,30]}
      ]
    },
    cipher: {
      symbolsVisible: false, hideAfter: 20, revealWindow: 10,
      key: [["☘","E"],["★","V"],["♥","R"],["▲","A"],["☂","S"],["❖","Y"],["✦","L"],["♔","O"],["●","T"]],
      decoys: [["◐","B"],["✿","C"],["⬟","D"],["◈","F"],["♦","G"]],
      words: [["☘","★","☘","♥"],["☂","●","▲","❖","☂"],["✦","♔","☂","●"]],
      answer: "EVER STAYS LOST"
    }
  },
  {
    id: 6, grades: "Grade 11 & 12",
    sudoku: {
      size: 6, box: [2,3],
      puzzle:   [[0,6,0,5,1,0],[5,0,0,0,0,2],[0,0,4,0,0,5],[0,3,0,6,0,0],[0,0,0,0,5,0],[3,0,0,0,0,6]],
      solution: [[4,6,2,5,1,3],[5,1,3,4,6,2],[6,2,4,1,3,5],[1,3,5,6,2,4],[2,4,6,3,5,1],[3,5,1,2,4,6]]
    },
    spot: {
      imgA: "assets/images/band6_a.jpg", imgB: "assets/images/band6_b.jpg",
      hits: [
        {label:"Window shutters", box:[81,0,19,40]},
        {label:"Desk lamp glow", box:[14,54,16,30]},
        {label:"Ink bottle color", box:[59,54,10,20]},
        {label:"Coffee mug", box:[69,68,12,20]},
        {label:"Book stack arrangement", box:[77,54,16,26]},
        {label:"Clock hands", box:[67,0,12,15]},
        {label:"Scroll position", box:[84,58,15,22]},
        {label:"Chair position", box:[31,44,18,30]}
      ]
    },
    cipher: {
      symbolsVisible: false, hideAfter: 20, revealWindow: 8,
      key: [["⬟","L"],["♦","O"],["◈","S"],["☘","T"],["✶","F"],["✿","V"],["♪","E"],["●","R"],["☾","C"],["✚","I"]],
      decoys: [["★","A"],["▲","B"],["☂","D"],["❖","G"],["♔","M"],["◐","P"]],
      words: [["⬟","♦","◈","☘"],["✶","♦","●","♪","✿","♪","●"],["●","♪","☾","♦","✿","♪","●"],["✚","☘"]],
      answer: "LOST FOREVER RECOVER IT"
    }
  }
];

// Zone metadata (names, mission copy, timer allocation in seconds)
const ZONES = [
  { n:1, key:"sudoku", name:"OPERATION 1 — ACCESS THE SECURITY VAULT", hint:"Fill every row, column and box with 1–N, no repeats.", time:120 },
  { n:2, key:"spot",   name:"OPERATION 2 — SEARCH THE EVIDENCE ROOM", hint:"Tap anywhere something looks different. Keep scanning — you won't be told how many to find.", time:150 },
  { n:3, key:"cipher", name:"OPERATION 3 — RESTORE THE TRANSMISSION", hint:"Match every symbol to its letter using the key.", time:150 }
];

const BRIEF_TEXT = "A highly important package addressed to Decipher Academy has gone missing. Three secure operations stand between you and its recovery. <strong>Access the Security Vault. Search the Evidence Room. Restore the Transmission.</strong> Recover all three fragments and the package is restored — right there on your screen. Are you ready?";
