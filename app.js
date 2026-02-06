const suits = ["♠", "♥", "♦", "♣"];
const ranks = [
  { label: "A", value: 11 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4", value: 4 },
  { label: "5", value: 5 },
  { label: "6", value: 6 },
  { label: "7", value: 7 },
  { label: "8", value: 8 },
  { label: "9", value: 9 },
  { label: "10", value: 10 },
  { label: "J", value: 10 },
  { label: "Q", value: 10 },
  { label: "K", value: 10 },
];

const state = {
  deck: [],
  player: [],
  dealer: [],
  inRound: false,
  wins: 0,
  revealDealer: false,
  balance: 1000,
  bet: 0,
};

const dom = {
  dealerHand: document.getElementById("dealer-hand"),
  playerHand: document.getElementById("player-hand"),
  dealerTotal: document.getElementById("dealer-total"),
  playerTotal: document.getElementById("player-total"),
  dealerScore: document.getElementById("dealer-score"),
  playerScore: document.getElementById("player-score"),
  wins: document.getElementById("wins"),
  balance: document.getElementById("balance"),
  bet: document.getElementById("bet"),
  status: document.getElementById("status"),
  deal: document.getElementById("deal"),
  hit: document.getElementById("hit"),
  stand: document.getElementById("stand"),
  reset: document.getElementById("reset"),
  bet10: document.getElementById("bet-10"),
  bet50: document.getElementById("bet-50"),
  bet100: document.getElementById("bet-100"),
  betClear: document.getElementById("bet-clear"),
  deckCount: document.getElementById("deck-count"),
};

function buildDeck() {
  const deck = [];
  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({
        label: rank.label,
        value: rank.value,
        suit,
      });
    }
  }
  return deck;
}

function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function dealCard(hand) {
  if (state.deck.length === 0) {
    state.deck = shuffle(buildDeck());
  }
  const card = state.deck.pop();
  hand.push(card);
  updateDeckCount();
}

function handValue(hand) {
  let total = hand.reduce((sum, card) => sum + card.value, 0);
  let aces = hand.filter((card) => card.label === "A").length;
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return total;
}

function renderHand(container, hand, hideFirst = false) {
  container.innerHTML = "";
  hand.forEach((card, index) => {
    const cardEl = document.createElement("div");
    cardEl.className = "card";

    if (hideFirst && index === 0) {
      cardEl.classList.add("card--hidden");
      container.appendChild(cardEl);
      return;
    }

    const value = document.createElement("div");
    value.textContent = card.label;
    const suit = document.createElement("div");
    suit.textContent = card.suit;
    suit.className = "card__suit";

    cardEl.appendChild(value);
    cardEl.appendChild(suit);
    container.appendChild(cardEl);
  });
}

function setStatus(message) {
  dom.status.textContent = message;
}

function updateTotals() {
  const playerTotal = handValue(state.player);
  const dealerTotal = handValue(state.dealer);
  dom.playerTotal.textContent = playerTotal;
  dom.playerScore.textContent = playerTotal;

  if (state.revealDealer) {
    dom.dealerTotal.textContent = dealerTotal;
    dom.dealerScore.textContent = dealerTotal;
  } else {
    dom.dealerTotal.textContent = "?";
    dom.dealerScore.textContent = dealerTotal;
  }

  dom.balance.textContent = `$${state.balance}`;
  dom.bet.textContent = `$${state.bet}`;
}

function updateButtons() {
  dom.hit.disabled = !state.inRound;
  dom.stand.disabled = !state.inRound;
  dom.deal.disabled = state.inRound || state.bet === 0;
  dom.bet10.disabled = state.inRound;
  dom.bet50.disabled = state.inRound;
  dom.bet100.disabled = state.inRound;
  dom.betClear.disabled = state.inRound || state.bet === 0;
}

function updateDeckCount() {
  dom.deckCount.textContent = `Deck: ${state.deck.length}`;
}

function startRound() {
  if (state.bet <= 0) {
    setStatus("Place a bet first.");
    return;
  }
  if (state.bet > state.balance) {
    setStatus("Bet exceeds balance.");
    return;
  }

  state.player = [];
  state.dealer = [];
  state.inRound = true;
  state.revealDealer = false;
  if (state.deck.length < 15) {
    state.deck = shuffle(buildDeck());
  }

  dealCard(state.player);
  dealCard(state.dealer);
  dealCard(state.player);
  dealCard(state.dealer);

  renderHand(dom.playerHand, state.player);
  renderHand(dom.dealerHand, state.dealer, true);
  updateTotals();
  updateButtons();
  setStatus("Hit or stand?");

  const playerTotal = handValue(state.player);
  if (playerTotal === 21) {
    endRound("Blackjack! You win.");
  }
}

function hit() {
  if (!state.inRound) return;
  dealCard(state.player);
  renderHand(dom.playerHand, state.player);
  updateTotals();
  const total = handValue(state.player);
  if (total > 21) {
    endRound("Bust. Dealer wins.");
  } else if (total === 21) {
    stand();
  }
}

function dealerTurn() {
  while (handValue(state.dealer) < 17) {
    dealCard(state.dealer);
  }
}

function stand() {
  if (!state.inRound) return;
  state.revealDealer = true;
  dealerTurn();
  renderHand(dom.dealerHand, state.dealer, false);
  updateTotals();

  const playerTotal = handValue(state.player);
  const dealerTotal = handValue(state.dealer);

  if (dealerTotal > 21 || playerTotal > dealerTotal) {
    endRound("You win.");
  } else if (playerTotal < dealerTotal) {
    endRound("Dealer wins.");
  } else {
    endRound("Push. It's a tie.");
  }
}

function endRound(message) {
  state.inRound = false;
  state.revealDealer = true;
  renderHand(dom.dealerHand, state.dealer, false);
  updateTotals();
  updateButtons();

  if (message.includes("You win")) {
    state.wins += 1;
    dom.wins.textContent = state.wins;
    state.balance += state.bet;
  } else if (message.includes("Dealer wins")) {
    state.balance -= state.bet;
  }

  setStatus(message + " Press Deal to play again.");
  state.bet = 0;
  updateTotals();
}

function resetGame() {
  state.deck = shuffle(buildDeck());
  state.player = [];
  state.dealer = [];
  state.inRound = false;
  state.revealDealer = false;
  state.wins = 0;
  state.balance = 1000;
  state.bet = 0;
  dom.wins.textContent = "0";
  renderHand(dom.playerHand, state.player);
  renderHand(dom.dealerHand, state.dealer);
  updateTotals();
  updateButtons();
  updateDeckCount();
  setStatus("Press Deal to start.");
}

function addBet(amount) {
  if (state.inRound) return;
  if (state.bet + amount > state.balance) {
    setStatus("Not enough balance for that bet.");
    return;
  }
  state.bet += amount;
  updateTotals();
  updateButtons();
}

function clearBet() {
  if (state.inRound) return;
  state.bet = 0;
  updateTotals();
  updateButtons();
}

dom.deal.addEventListener("click", startRound);

dom.hit.addEventListener("click", hit);

dom.stand.addEventListener("click", stand);

dom.reset.addEventListener("click", resetGame);

dom.bet10.addEventListener("click", () => addBet(10));
dom.bet50.addEventListener("click", () => addBet(50));
dom.bet100.addEventListener("click", () => addBet(100));
dom.betClear.addEventListener("click", clearBet);

resetGame();
