const TARGET_DOMAIN = "https://x.com"
const DAILY_LIMIT_SEC = 3600;
let LAST_URL = "";

export function getTodayKey(): string {
  /**
   * 今日の日付キー(ex: 2026-4-7)を返す
   */
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

async function getRemainSeconds(): Promise<number> {
  /**
   * 今日の残り時間を取得(まだなければデフォルトのDAILY_LIMIT_SEC)を返す
   */
  const key = getTodayKey();
  const result: Record<string, number> = await chrome.storage.sync.get({ [key]: DAILY_LIMIT_SEC });
  return result[key];
}

async function setRemainSeconds(remain_sec: number): Promise<void> {
  /**
   * 今日の残り時間(remain_sec)を保存する
   */

  const date_string: string = getTodayKey();
  chrome.storage.sync.set({ [date_string]: remain_sec }).then(() => {
    if (chrome.runtime.lastError) {
      console.error("setRemainSeconds Error", chrome.runtime.lastError);
    }
  })
}

async function checkCurrentState(): Promise<void> {
  /**
   * chrome.tabsを監視し、以下のhandleTabChangeなどを呼び出す
   */
  const windows = await chrome.windows.getAll({ populate: true }); // populateの指定によってtabsなどのプロパティが設定される
  const focusedWindow = windows.find(w => w.focused); // focuseされているwindowを配列から取得する
  let isWatchingTarget = false;
  let activeTabId = -1;
  let next_last_url = "";

  if (focusedWindow && focusedWindow.tabs) { // focuseされているwindowがあり、そのwindowの中でfocuseされているタブがある場合
    const activeTab = focusedWindow.tabs.find(t => t.active);
    console.log("activeTabURL: ", activeTab?.url);
    if (activeTab && activeTab.url && activeTab.url.includes(TARGET_DOMAIN)) {
      console.log("watch Target");
      isWatchingTarget = true;
      activeTabId = activeTab.id!;
    }
    if (activeTab && typeof activeTab.url === "string") {
      next_last_url = activeTab.url;
    }
  }

  const remain = await getRemainSeconds();

  console.log(LAST_URL);
  console.log(next_last_url);

  if (LAST_URL.includes(TARGET_DOMAIN)) {
    await stopTrackingAndSave();
  }
  if (isWatchingTarget) {
    if (remain <= 0) { // 時間切れなら別のページに強制遷移
      await stopTrackingAndSave();
      await enforceLimit(activeTabId);
    } else {
      await startTracking();
    }
  }
  LAST_URL = next_last_url;
}

async function stopTrackingAndSave(): Promise<void> {
  /**
   * 他のタブに移った際に、現在の残り時間をstorageに格納する
   */
  const date_string = getTodayKey();
  const session = await chrome.storage.session.get("startTime");

  if (session.startTime && typeof session.startTime === "number") {
    const elapsedSec = Math.ceil((Date.now() - session.startTime) / 1000); // Date.now()は現在のミリ秒(UNIX時間基準)を返す
    const remain = await getRemainSeconds();

    const newRemainSec = Math.max(0, remain - elapsedSec);
    await setRemainSeconds(newRemainSec);

    await chrome.storage.session.remove("startTime");
    console.log(`Tracking stopped. Remaining: ${newRemainSec} sec`);
  }
}

async function startTracking(): Promise<void> {
  /**
   * 特定のURL(現在はx.com)を開いた際に呼び出される関数
   */
  const now: Date = new Date();
  // 時、分、秒を取得
  const hours: number = now.getHours();
  const minutes: number = now.getMinutes();
  const seconds: number = now.getSeconds();
  const date_string: string = getTodayKey();


  const remain_seconds = await getRemainSeconds();
  if (remain_seconds == 3600) { // 今日初めてアクセスした場合はデータを格納する
    setRemainSeconds(remain_seconds);
  }
  if (remain_seconds <= 0) {
    console.log("you cannot use X(Twitter) anymore");
    return;
  }

  // 曜日を取得
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const weekday = weekdays[now.getDay()];

  // 現在時刻をstorage_sessionに保存
  chrome.storage.session.set({
    "startTime": Date.now(),
  }).then(() => {
    console.log(`start Tracking in ${hours}:${minutes}:${seconds}`);
  });

}

async function enforceLimit(tabId: number): Promise<void> {
  /**
   * 強制的にリダイレクトを行う
   */
  const blockUrl = chrome.runtime.getURL("block.html");
  await chrome.tabs.update(tabId, { url: blockUrl });
}

// --- イベントリスナーの登録 ---
// タブが切り替わった時
chrome.tabs.onActivated.addListener(checkCurrentState);
// タブのURLが更新された時
chrome.tabs.onUpdated.addListener(checkCurrentState);
// ウィンドウのフォーカスが切り替わった時
chrome.windows.onFocusChanged.addListener(checkCurrentState);

// 拡張機能読み込み時に1度チェック
checkCurrentState();
