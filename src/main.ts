import './style.css'
import { createShuffledCards, type Card } from "./cards.ts";

// カード表示部分
const board = document.querySelector<HTMLDivElement>('#board')!;
// 残りペア表示部分
const remainingSpan = document.querySelector<HTMLSpanElement>('#remaining')!;
// リスタート処理
const restartButton = document.querySelector<HTMLButtonElement>('#restart')!;

// ゲーム全体の状態を持つ変数
// カードの状態を書き換える必要があるため let で宣言
let cards: Card[] = createShuffledCards();

// 今めくられている判定町のカードを一時保存する配列
let flippedCards: Card[] = [];

// 判定中（不一致で戻すアニメーション待ち）かどうかロックする
let isChecking = false;

// カード配列の中身をもとに、画面（#board）を描画しなおす関数
function renderBoard() {
	board.innerHTML = ''; // 一度空にして作り直す

	for (const card of cards) {
		const cardButton = document.createElement('button');
		cardButton.classList.add('card');

		// 揃っている場合
		if (card.isMatched) {
			cardButton.classList.add('matched');
		} else if (card.isFlipped) {
			cardButton.classList.add('flipped');
		}

		// めくれているまたは、揃っている場合
		if (card.isFlipped || card.isMatched) {
			// 数字を表示
			cardButton.textContent = card.value.toString();
		} else {
			// それ以外は"？"
			cardButton.textContent = '?';
		}

		// カードがクリックされたときの処理を追加
		cardButton.addEventListener('click', () => {
			handleCardClick(card);
		});

		board.appendChild(cardButton);
	}

	// 揃っていないカードの枚数を数えて2で割る→残りのペアを計算
	const remainingPairs = cards.filter(c => !c.isMatched).length / 2;
	remainingSpan.textContent = remainingPairs.toString();

	// 全部そろったらCLEAR
	if (remainingPairs === 0) {
		remainingSpan.textContent = '0 クリア！';
	}
}

// リスタートボタンが押されたときの処理
restartButton.addEventListener('click', () => {
	// カードを入れ替え（数字の配置リセット）
	cards = createShuffledCards();
	// 初期化
	flippedCards = [];
	isChecking = false;
	// 初期化状態を画面に反映
	renderBoard();
});

// クリックされたカードを受け取る
function handleCardClick(card: Card) {
	// 判定中、すでにめくれている、揃っているカードは無視する
	if (isChecking || card.isFlipped || card.isMatched) {
		return;
	}

	card.isFlipped = true;
	flippedCards.push(card);
	renderBoard();

	// 2枚めくれたら判定する
	if (flippedCards.length === 2) {
		isChecking = true;
		// 配列の分割代入
		// flippedCards[0]をfirst、flippedCards[1]をsecondに取り出す
		const [first, second] = flippedCards;

		if (first.value === second.value) {
			// 一致したらすぐに確定
			first.isMatched = true;
			second.isMatched = true;
			flippedCards = [];
			isChecking = false;
			renderBoard()
		} else {
			// 不一致の場合は800ミリ秒待ってから裏に戻す
			// この期間操作を受け付けない
			setTimeout(() => {
				first.isFlipped = false;
				second.isFlipped = false;
				flippedCards = [];
				isChecking = false;
				renderBoard();
			}, 800);
		}
	}
}

renderBoard();
