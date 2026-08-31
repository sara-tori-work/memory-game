export interface Card {
	id: number;         // カード区別用の番号
	value: number;      // カードの数字（1～8）
	isFlipped: boolean; // めくれてる？
	isMatched: boolean; // そろってる？
}

// 8ペアのカード配列を作り、シャッフルして返す関数
// 引数pairCount: number を受け取る
export function createShuffledCards(pairCount: number): Card[] {
	const values: number[] = []; // pairCountまでの数字を配列に詰める
	for(let i = 1; i <= pairCount; i++){
		values.push(i);
	}
	const pairedValues = [...values, ...values]; // 同じ数字を2つずつ並べる(スプレッド構文)16個作る。ペアの元。

	// Fisher-Yatesアルゴリズムでシャッフル
	// Fisher-Yatesアルゴリズム：まだ処理していない範囲でランダムな位置と交換していくアルゴリズム
	// 数字の並びがランダムになる
	for(let i = pairedValues.length - 1; i > 0; i--){
		const j = Math.floor(Math.random() * (i + 1));
		[pairedValues[i], pairedValues[j]] = [pairedValues[j], pairedValues[i]]; // 一時変数を使わずに2つの値を入れ替える
	}

	// シャッフルした数字それぞれに、Card型のオブジェクトを割り当てる
	return pairedValues.map((value, index) => ({
		id: index,        // 配列のインデックスをそのまま
		value: value,     // その数字
		isFlipped: false, // めくったカードのオブジェ
		isMatched: false, // そろったカードのオブジェ
	}));
}
