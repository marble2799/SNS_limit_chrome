import { getTodayKey } from "./background";
const DAILY_LIMIT_SEC: number = 3600;
const TARGET_DOMAIN: string = "https://x.com";


async function updateDisplay(): Promise<void> {
  const key = getTodayKey();

  // Sync Storageからベースの残り時間を取得
  const syncData = await chrome.storage.sync.get({ [key]: DAILY_LIMIT_SEC });
  let remain = syncData[key] as number;

  // もし現在対象サイトを閲覧中なら、今この瞬間の経過時間も差し引く
  const windows = await chrome.windows.getAll({ populate: true }); // populateの指定によってtabsなどのプロパティが設定される
  const focusedWindow = windows.find(w => w.focused); // focuseされているwindowを配列から取得する

  if (focusedWindow && focusedWindow.tabs) { // focuseされているwindowがあり、そのwindowの中でfocuseされているタブがある場合
    const activeTab = focusedWindow.tabs.find(t => t.active);
    if (activeTab && activeTab.url && activeTab.url.includes(TARGET_DOMAIN)) {
      console.log("now watching!");
      const sessionData = await chrome.storage.session.get("startTime");
      if (typeof sessionData.startTime === "number") {
        const elapsed = Math.floor((Date.now() - sessionData.startTime) / 1000);
        remain = Math.max(0, remain - elapsed);
      }
    }
  }

  // mm:ss 形式にフォーマット
  const m = Math.floor(remain / 60).toString().padStart(2, '0');
  const s = (remain % 60).toString().padStart(2, '0');

  // 画面の更新
  const clockEl = document.getElementById('clock');
  if (clockEl) clockEl.textContent = `${m}:${s}`;

  const dateEl = document.getElementById('date');
  if (dateEl) dateEl.textContent = key;
}

// ポップアップを開いた瞬間に1回実行し、その後1秒ごとに更新
updateDisplay();
setInterval(updateDisplay, 1000);

// テスト用ボタンの動作（ストレージの中身をコンソールに出力）
document.getElementById('test_btn')?.addEventListener('click', async () => {
  const syncData = await chrome.storage.sync.get(null);
  console.log('All Sync Data:', syncData);
  const sessionData = await chrome.storage.session.get(null);
  console.log('All Session Data:', sessionData);
});
