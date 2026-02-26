// ─── RPG Text Generation Utilities ───

export function commitMsg(id, message, branch) {
  return {
    title: "📕 冒険の書に きろくした！",
    type: "commit",
    hl: id,
    lines: [
      `セーブポイント ${id} が「${branch}」ルートに出現！`,
      `メモ: 「${message}」`,
      "",
      "▶ コミット = 冒険の記録を結晶に封じる",
    ],
  };
}

export function branchMsg(name, fromId) {
  return {
    title: `🗺 新ルート「${name}」を発見した！`,
    type: "branch",
    hl: fromId,
    lines: [
      `セーブポイント ${fromId} から分かれ道が見つかった！`,
      "",
      "▶ ブランチ = 分かれ道の道しるべ",
      "▶ まだ勇者は移動していない",
      `▶ git checkout ${name} で移動しよう`,
    ],
  };
}

export function checkoutMsg(name, fromId, toId) {
  return {
    title: `🗡 勇者は「${name}」ルートへ移動した！`,
    type: "checkout",
    hl: toId,
    lines: [
      fromId === toId
        ? `同じセーブポイント ${toId} だが、ルートが変わった！`
        : `${fromId} → ${toId} へ移動した！`,
      "",
      "▶ checkout = 別のルートに切り替える",
      `▶ これからの記録は「${name}」ルートに残る`,
    ],
  };
}

export function checkoutBranchMsg(name, fromId) {
  return {
    title: `🗺 新ルート「${name}」へ出発！`,
    type: "checkout-b",
    hl: fromId,
    lines: [
      `${fromId} で分かれ道を見つけ、すぐに進んだ！`,
      "",
      "▶ checkout -b = ルート発見 + 即移動",
      `▶ これからの記録は「${name}」ルートに残る`,
    ],
  };
}

export function detachedMsg(commitId) {
  return {
    title: "⚠ 勇者は はぐれてしまった！",
    type: "detach",
    hl: commitId,
    lines: [
      `セーブポイント ${commitId} に直接飛んだ。`,
      "ルートに属していない危険な状態！",
      "",
      "▶ この状態でセーブすると記録が迷子に…",
      "▶ git checkout -b <名前> で新ルートを作ろう",
    ],
  };
}

export function ffMsg(branch, target, fromId, toId) {
  return {
    title: "⚡ 道がまっすぐつながった！",
    type: "ff",
    hl: toId,
    lines: [
      `「${branch}」の道しるべを「${target}」の位置まで進めた。`,
      "新しいセーブポイントは作られない。",
      "",
      `▶ ${branch}: ${fromId} → ${toId}`,
      "▶ 分岐がなかったので道しるべを動かすだけでOK",
    ],
  };
}

export function mergeMsg(branch, target, mergeId, curId, tgtId) {
  return {
    title: "🏰 二つの道が合流した！",
    type: "merge",
    hl: mergeId,
    lines: [
      `「${target}」と「${branch}」が一つに！`,
      `合流地点 ${mergeId} が出現した。`,
      "",
      "▶ ふたつの親を持つ特別なセーブポイント",
      `▶ 親1: ${curId}（${branch}）`,
      `▶ 親2: ${tgtId}（${target}）`,
    ],
  };
}

export function conflictMsg(source) {
  return {
    title: "⚔ 矛盾のモンスターが現れた！",
    type: "conflict",
    lines: [
      `「${source}」との合流で矛盾が発生！`,
      "同じファイルが異なる内容に変更されている！",
      "",
      "▶ サイドパネルで矛盾を解消しよう",
      "▶ 解消後 git add → git commit で完了",
    ],
  };
}

export function stashMsg(count) {
  return {
    title: "📦 アイテムを預けた！",
    type: "stash",
    lines: [
      "作業中のアイテムを預かり所に保管した。",
      `預かり数: ${count}`,
      "",
      "▶ git stash pop で取り出せる",
      "▶ git stash list で一覧を確認",
    ],
  };
}

export function stashPopMsg() {
  return {
    title: "📦 アイテムを受け取った！",
    type: "stash",
    lines: [
      "預かり所からアイテムを取り出した！",
      "",
      "▶ 作業ディレクトリに変更が復元された",
    ],
  };
}

export function rebaseMsg(branch, target, count) {
  return {
    title: "📜 歴史を書き換えた！",
    type: "rebase",
    lines: [
      `「${branch}」の記録を「${target}」の上に書き直した。`,
      `${count}個のセーブポイントを新たに配置。`,
      "",
      "▶ 古い記録はゴーストとなり薄れていく…",
      "▶ 一本道の美しい歴史が完成した",
    ],
  };
}

export function cherryPickMsg(id, newId) {
  return {
    title: "💎 宝物を選んだ！",
    type: "cherry-pick",
    hl: newId,
    lines: [
      `セーブポイント ${id} の変更を複製した！`,
      `新しいセーブポイント ${newId} が出現。`,
      "",
      "▶ cherry-pick = 他ルートの宝だけ持ってくる",
    ],
  };
}

export function resetMsg(mode, targetId) {
  const modeNames = { soft: "やさしい", mixed: "ふつうの", hard: "完全な" };
  return {
    title: `⏪ ${modeNames[mode]}時間戻し！`,
    type: "reset",
    hl: targetId,
    lines: [
      `セーブポイント ${targetId} の時代に戻った。`,
      ...(mode === "soft" ? [
        "▶ カバンの中身もメモもそのまま",
        "▶ HEADだけが移動した",
      ] : mode === "mixed" ? [
        "▶ カバンの中身は残るがメモは消えた",
        "▶ HEADとステージングがリセット",
      ] : [
        "▶ 全てが失われた…",
        "▶ HEAD、ステージング、作業ディレクトリ全てリセット",
      ]),
      "",
      "▶ git reflog で過去の記録は辿れる",
    ],
  };
}

export function revertMsg(targetId, newId) {
  return {
    title: "🔄 安全に取り消した！",
    type: "revert",
    hl: newId,
    lines: [
      `セーブポイント ${targetId} の変更を打ち消した。`,
      `逆の変更が ${newId} として記録された。`,
      "",
      "▶ revert = 歴史を残して安全に取り消す",
    ],
  };
}

export function reflogMsg(entries) {
  return {
    title: "📓 勇者の冒険日記",
    type: "reflog",
    lines: entries.length
      ? entries.map((e, i) => `HEAD@{${i}} ${e.to} ${e.message} （${e.branch}）`)
      : ["日記にはまだ何も書かれていない…"],
  };
}

export function pushMsg(branch) {
  return {
    title: "🏰 王城に報告した！",
    type: "remote",
    lines: [
      `「${branch}」の冒険成果を王城に届けた！`,
      "",
      "▶ push = ローカルの記録をリモートにコピー",
    ],
  };
}

export function pullMsg(branch, newCommits) {
  return {
    title: "🏰 王城から受け取った！",
    type: "remote",
    lines: [
      `仲間の冒険成果を受け取った！`,
      `${newCommits}件の新しいセーブポイント。`,
      "",
      "▶ pull = fetch + merge",
    ],
  };
}

export function fetchMsg() {
  return {
    title: "🔭 王城の情報を確認した！",
    type: "remote",
    lines: [
      "王城の状況を確認した。",
      "",
      "▶ fetch = 情報確認のみ（合流はしない）",
      "▶ git pull で取り込もう",
    ],
  };
}

export function prCreateMsg(title) {
  return {
    title: "📋 冒険報告書を提出した！",
    type: "pr",
    lines: [
      `報告書「${title}」を王城に提出。`,
      "長老の審査を待とう…",
      "",
      "▶ PR = 成果を審査に出す",
    ],
  };
}

export function prMergeMsg(title) {
  return {
    title: "📋 報告書が承認された！",
    type: "pr",
    lines: [
      `「${title}」が長老に認められた！`,
      "成果が王城の記録に統合された。",
    ],
  };
}

export function errorMsg(text, extra = []) {
  return {
    title: "💀 しっぱい！",
    type: "error",
    lines: [text, ...extra],
  };
}

export function infoMsg(title, lines) {
  return { title, type: "info", lines };
}
