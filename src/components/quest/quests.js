// ─── Quest Definitions ───
// All quest data for QuestBoard

export const QUESTS = [
  // ═══ Basic Quests (Lv.1) ═══
  {
    id: "init",
    icon: "🏛",
    label: "冒険の準備",
    level: 1,
    description: "git init でリポジトリの仕組みを学ぼう",
    steps: [
      { cmd: "git init", note: "冒険者ギルドに登録！ .git/ の中身を確認しよう" },
      { cmd: null, note: "冒険の書に名前を書こう", interactiveEdit: { file: "README.md", initial: "# 冒険の始まり\n勇者の名前: " } },
      { cmd: "git add .", note: "全てのファイルを記録準備（カバン→巻物）" },
      { cmd: 'git commit -m "冒険の始まり"', note: "最初のセーブポイントを作成！" },
      { cmd: "git show c1", note: "セーブポイントの中身を覗いてみよう！" },
    ],
  },
  {
    id: "save",
    icon: "📕",
    label: "セーブしよう",
    level: 1,
    description: "commit の基本を学ぼう",
    steps: [
      { cmd: 'git commit -m "はじめての冒険"', note: "冒険の書に記録！セーブポイント出現" },
      { cmd: 'git commit -m "スライムを倒した"', note: "さらに冒険を記録" },
    ],
  },
  {
    id: "route",
    icon: "🗺",
    label: "分かれ道",
    level: 1,
    description: "branch + checkout を学ぼう",
    steps: [
      { cmd: "git branch サブクエスト", note: "分かれ道を発見（道しるべが立つ）" },
      { cmd: "git checkout サブクエスト", note: "勇者が新ルートへ移動！" },
      { cmd: 'git commit -m "宝箱を発見"', note: "サブクエストで冒険を記録" },
    ],
  },
  {
    id: "join",
    icon: "🏰",
    label: "道の合流",
    level: 1,
    description: "merge (FF + 通常) を学ぼう",
    steps: [
      { cmd: "git checkout main", note: "メインルートに戻る" },
      { cmd: "git merge サブクエスト", note: "二つの道が合流！" },
    ],
  },
  {
    id: "full",
    icon: "🎓",
    label: "冒険の全体像",
    level: 1,
    description: "ブランチワークフロー全体を体験",
    steps: [
      { cmd: 'git commit -m "旅立ち"', note: "最初の記録" },
      { cmd: "git checkout -b 洞窟探検", note: "新ルートへ即出発" },
      { cmd: 'git commit -m "鍵を手に入れた"', note: "洞窟で冒険" },
      { cmd: 'git commit -m "ボス撃破"', note: "さらに進む" },
      { cmd: "git checkout main", note: "メインに帰還" },
      { cmd: 'git commit -m "町を復興"', note: "メインでも進行" },
      { cmd: "git merge 洞窟探検", note: "冒険の成果を合流！" },
    ],
  },

  // ═══ Advanced Quests (Lv.2) ═══
  {
    id: "stash",
    icon: "📦",
    label: "アイテム預かり所",
    level: 2,
    description: "stash / stash pop を学ぼう",
    setup: (execCommand, editFile) => {
      execCommand('git commit -m "旅の準備"');
    },
    steps: [
      { cmd: null, note: "まず作業中のファイルを変更", action: (editFile) => { editFile("README.md", "# 冒険の始まり\n作業中の変更..."); } },
      { cmd: "git stash", note: "アイテムを預かり所に保管！" },
      { cmd: "git stash list", note: "預かりリストを確認" },
      { cmd: "git stash pop", note: "アイテムを取り出す！" },
    ],
  },
  {
    id: "rebase-quest",
    icon: "📜",
    label: "歴史の書き換え",
    level: 2,
    description: "rebase で線形化を学ぼう",
    steps: [
      { cmd: 'git commit -m "基盤づくり"', note: "mainに記録" },
      { cmd: "git checkout -b 機能追加", note: "新ルートで作業" },
      { cmd: 'git commit -m "新機能の実装"', note: "機能ブランチで記録" },
      { cmd: "git checkout main", note: "mainに戻る" },
      { cmd: 'git commit -m "バグ修正"', note: "mainでも進行" },
      { cmd: "git checkout 機能追加", note: "機能ブランチに戻る" },
      { cmd: "git rebase main", note: "歴史を書き換え！一本道に" },
    ],
  },
  {
    id: "cherry-pick-quest",
    icon: "💎",
    label: "宝物の選択",
    level: 2,
    description: "cherry-pick を学ぼう",
    steps: [
      { cmd: 'git commit -m "通常の冒険"', note: "mainで冒険" },
      { cmd: "git checkout -b 秘密ルート", note: "秘密のルートへ" },
      { cmd: 'git commit -m "伝説の武器を発見"', note: "貴重な発見！" },
      { cmd: 'git commit -m "隠しボスを撃破"', note: "さらに冒険" },
      { cmd: "git checkout main", note: "mainに帰還" },
      { cmd: null, note: "秘密ルートのc3だけ持ってくる", autoCmd: "git cherry-pick c3" },
    ],
  },
  {
    id: "reset-quest",
    icon: "⏪",
    label: "時間の巻き戻し",
    level: 2,
    description: "reset --soft/--mixed/--hard の違いを体験",
    steps: [
      { cmd: 'git commit -m "第一章"', note: "記録1" },
      { cmd: 'git commit -m "第二章"', note: "記録2" },
      { cmd: 'git commit -m "第三章"', note: "記録3" },
      { cmd: "git reset --soft c1", note: "やさしい巻き戻し → HEADだけ移動" },
      { cmd: "git status", note: "カバンとメモを確認（そのまま！）" },
      { cmd: "git reset --hard c1", note: "完全な巻き戻し → 全てリセット" },
      { cmd: "git status", note: "全てが消えた…" },
    ],
  },
  {
    id: "revert-quest",
    icon: "🔄",
    label: "安全な取り消し",
    level: 2,
    description: "revert を学ぼう",
    steps: [
      { cmd: 'git commit -m "良い変更"', note: "良い変更を記録" },
      { cmd: 'git commit -m "間違った変更"', note: "あ、間違えた！" },
      { cmd: "git revert c2", note: "安全に取り消し！歴史は残る" },
      { cmd: "git log", note: "ログを確認 — revertコミットがある！" },
    ],
  },
  {
    id: "reflog-quest",
    icon: "📓",
    label: "失われた記憶",
    level: 2,
    description: "reflog でコミット復活を体験",
    steps: [
      { cmd: 'git commit -m "大切な記録1"', note: "記録を作成" },
      { cmd: 'git commit -m "大切な記録2"', note: "さらに記録" },
      { cmd: 'git commit -m "大切な記録3"', note: "もう一つ記録" },
      { cmd: "git reset --hard c1", note: "完全な巻き戻し！c2, c3 が消えた…" },
      { cmd: "git reflog", note: "冒険日記を開く — 全ての記録が残っている！" },
      { cmd: "git checkout c3", note: "失われたセーブポイントへ！" },
      { cmd: "git checkout -b 救出ルート", note: "新しいルートで安全に復帰！" },
    ],
  },

  // ═══ Team Development Quests (Lv.3) ═══
  {
    id: "remote",
    icon: "🤝",
    label: "はじめての仲間",
    level: 3,
    description: "remote, push, pull の基礎",
    steps: [
      { cmd: 'git commit -m "冒険の成果"', note: "まず冒険成果を記録" },
      { cmd: "git push", note: "王城に報告！" },
      { cmd: "git fetch", note: "王城の情報を確認" },
    ],
  },
  {
    id: "conflict",
    icon: "⚔",
    label: "矛盾との戦い",
    level: 3,
    description: "コンフリクト解消 (ボス戦)",
    setup: (execCommand, editFile, state) => {
      // This will be handled by the quest board with teammate simulation
    },
    steps: [
      { cmd: null, note: "武器ファイルを変更", action: (editFile) => { editFile("weapons.txt", "剣: 炎の剣"); } },
      { cmd: "git add .", note: "変更を準備" },
      { cmd: 'git commit -m "炎の剣を入手"', note: "変更を記録" },
      { cmd: "git merge main", note: "合流を試みる…矛盾発生！" },
      { cmd: null, note: "サイドパネルで矛盾を解消しよう！", waitForConflictResolution: true },
    ],
  },
  {
    id: "rebase-vs-merge",
    icon: "⚖",
    label: "リベース vs マージ",
    level: 3,
    description: "分割画面で履歴の違いを比較",
    steps: [
      { cmd: 'git commit -m "基本機能"', note: "基盤を作る" },
      { cmd: "git checkout -b feature", note: "機能ブランチへ" },
      { cmd: 'git commit -m "feature追加"', note: "機能を追加" },
      { cmd: "git checkout main", note: "mainに戻る" },
      { cmd: 'git commit -m "main更新"', note: "mainも進行" },
      { cmd: "git checkout feature", note: "featureに戻る" },
      { cmd: "git rebase main", note: "rebase! 一本道になった" },
      { cmd: "git log", note: "ログを確認 — 線形の歴史！" },
    ],
  },
  {
    id: "pr",
    icon: "📋",
    label: "冒険報告書",
    level: 3,
    description: "PR作成→レビュー→マージ",
    steps: [
      { cmd: 'git commit -m "報告準備"', note: "成果を記録" },
      { cmd: "git checkout -b 報告用", note: "報告用ルートへ" },
      { cmd: 'git commit -m "報告内容をまとめた"', note: "報告を整理" },
      { cmd: "git push", note: "王城に送信" },
      { cmd: 'git pr create "冒険の成果報告"', note: "報告書を提出！" },
      { cmd: "git pr merge", note: "報告書が承認された！" },
    ],
  },
];

export function getQuestsByLevel(level) {
  return QUESTS.filter(q => q.level === level);
}

export function getQuest(id) {
  return QUESTS.find(q => q.id === id);
}
