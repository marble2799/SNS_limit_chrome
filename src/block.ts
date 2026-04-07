// block.ts

// background.ts と同じ日付キー取得関数
function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

document.getElementById('extend-btn')?.addEventListener('click', async () => {
  const key = getTodayKey();

  // 1. Sync Storage の残り時間を 900秒（15分）にセット
  await chrome.storage.sync.set({ [key]: 900 });

  // 2. Session Storage に現在のタイムスタンプをセット（即座にカウントダウンを再開させるため）
  await chrome.storage.session.set({ startTime: Date.now() });

  // 3. X(Twitter) へリダイレクトして閲覧を再開させる
  window.location.href = "https://x.com";
});
