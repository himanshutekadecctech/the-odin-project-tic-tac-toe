// ---------- Gameboard (single instance, so the factory is wrapped in an IIFE) ----------

const Gameboard = (function () {
  let board = ["", "", "", "", "", "", "", "", ""];

  const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  const getBoard = () => board;

  const reset = () => {
    board = ["", "", "", "", "", "", "", "", ""];
  };

  // Returns false if the spot is already taken
  const placeMark = (index, mark) => {
    if (board[index] !== "") return false;
    board[index] = mark;
    return true;
  };

  const hasWinningLine = (mark) =>
    winningLines.some((line) => line.every((index) => board[index] === mark));

  const isFull = () => board.every((cell) => cell !== "");

  // Handy while playing in the console
  const printBoard = () => {
    console.log(`
 ${board[0] || " "} | ${board[1] || " "} | ${board[2] || " "}
---+---+---
 ${board[3] || " "} | ${board[4] || " "} | ${board[5] || " "}
---+---+---
 ${board[6] || " "} | ${board[7] || " "} | ${board[8] || " "}
`);
  };

  return { getBoard, reset, placeMark, hasWinningLine, isFull, printBoard };
})();

// ---------- Player factory (two instances needed) ----------

function createPlayer(name, mark) {
  const getName = () => name;
  const getMark = () => mark;
  return { getName, getMark };
}

// ---------- Game controller ----------

const GameController = (function () {
  let players = [];
  let activePlayer = null;
  let gameOver = false;
  let result = "";

  const start = (nameOne, nameTwo) => {
    players = [
      createPlayer(nameOne || "Player One", "X"),
      createPlayer(nameTwo || "Player Two", "O"),
    ];
    activePlayer = players[0];
    gameOver = false;
    result = "";
    Gameboard.reset();
  };

  const switchPlayer = () => {
    activePlayer = activePlayer === players[0] ? players[1] : players[0];
  };

  const getActivePlayer = () => activePlayer;
  const isGameOver = () => gameOver;

  const getMessage = () =>
    gameOver ? result : `${activePlayer.getName()}'s turn (${activePlayer.getMark()})`;

  const playRound = (index) => {
    if (gameOver) return;
    if (!Gameboard.placeMark(index, activePlayer.getMark())) return;

    if (Gameboard.hasWinningLine(activePlayer.getMark())) {
      gameOver = true;
      result = `${activePlayer.getName()} wins!`;
    } else if (Gameboard.isFull()) {
      gameOver = true;
      result = "It's a tie!";
    } else {
      switchPlayer();
    }
  };

  return { start, playRound, getActivePlayer, isGameOver, getMessage };
})();

// ---------- Display controller ----------

const DisplayController = (function () {
  const boardDiv = document.querySelector("#board");
  const resultP = document.querySelector("#result");
  const startBtn = document.querySelector("#start-btn");
  const playerOneInput = document.querySelector("#player-one");
  const playerTwoInput = document.querySelector("#player-two");

  const render = () => {
    boardDiv.textContent = "";

    Gameboard.getBoard().forEach((cell, index) => {
      const button = document.createElement("button");
      button.classList.add("cell");
      button.dataset.index = index;
      button.textContent = cell;
      boardDiv.appendChild(button);
    });

    resultP.textContent = GameController.getMessage();
  };

  boardDiv.addEventListener("click", (event) => {
    const index = event.target.dataset.index;
    if (index === undefined) return;

    GameController.playRound(Number(index));
    render();
  });

  startBtn.addEventListener("click", () => {
    GameController.start(playerOneInput.value.trim(), playerTwoInput.value.trim());
    render();
  });

  GameController.start(playerOneInput.value, playerTwoInput.value);
  render();

  return { render };
})();
