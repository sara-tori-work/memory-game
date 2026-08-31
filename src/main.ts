import './style.css'
import { createShuffledCards, type Card } from "./cards.ts";

// カード表示部分
const board = document.querySelector<HTMLDivElement>('#board')!;
// 残りペア表示部分
const remainingSpan = document.querySelector<HTMLSpanElement>('#remaining')!;
// リスタート処理
const restartButton = document.querySelector<HTMLButtonElement>('#restart')!;
// 難易度取得
const difficultySelect = document.querySelector<HTMLSelectElement>('#difficulty')!;

// ゲーム全体の状態を持つ変数
// カードの状態を書き換える必要があるため let で宣言
let cards: Card[] = createShuffledCards(Number(difficultySelect));

// 今めくられている判定町のカードを一時保存する配列
let flippedCards: Card[] = [];

// 判定中（不一致で戻すアニメーション待ち）かどうかロックする
let isChecking = false;

// カードのidとDOM要素（ボタン）を紐づけておく
let cardElements = new Map<number, HTMLButtonElement>();

// 最初に1回だけ、n枚のボタンを作る関数
function  buildBoard() {
	board.innerHTML = ''; // 一度空にして作り直す
	cardElements.clear();

	for (const card of cards) {
		const cardButton = document.createElement('button');
		cardButton.classList.add('card');

		// カードの中身を「内側の箱(inner)」+「表面(front)」+「裏面(back)」の3段階構造にする
		cardButton.innerHTML = `
		<div class="card-inner">
			<div class="card-front">${card.value}</div>
			<div class="card-back"></div>
		</div>
		`;

		// カードがクリックされたときの処理を追加
		cardButton.addEventListener('click', () => {
			handleCardClick(card);
		});

		board.appendChild(cardButton);
		cardElements.set(card.id, cardButton);
	}
}

// 既存のボタンのクラスだけを、今の状態に合わせて更新する関数
function updateBoard() {
	for (const card of cards) {
		const cardButton = cardElements.get(card.id)!;
			cardButton.classList.toggle('matched', card.isMatched);
			// isFlippedまたはisMatchedのとき、flippedをつける
			cardButton.classList.toggle('flipped', card.isFlipped || card.isMatched);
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
	cards = createShuffledCards(Number(difficultySelect.value));
	// 初期化
	flippedCards = [];
	isChecking = false;
	// 関数呼び出し
	buildBoard();
	updateBoard();
});

// クリックされたカードを受け取る
function handleCardClick(card: Card) {
	// 判定中、すでにめくれている、揃っているカードは無視する
	if (isChecking || card.isFlipped || card.isMatched) {
		return;
	}

	card.isFlipped = true;
	flippedCards.push(card);
	updateBoard();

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
			updateBoard()
		} else {
			// 不一致の場合は800ミリ秒待ってから裏に戻す
			// この期間操作を受け付けない
			setTimeout(() => {
				first.isFlipped = false;
				second.isFlipped = false;
				flippedCards = [];
				isChecking = false;
				updateBoard();
			}, 800);
		}
	}
}

buildBoard();
updateBoard();

difficultySelect.addEventListener('change', () => {
	// カードを入れ替え（数字の配置リセット）
	cards = createShuffledCards(Number(difficultySelect.value));
	// 初期化
	flippedCards = [];
	isChecking = false;
	// 関数呼び出し
	buildBoard();
	updateBoard();
});
