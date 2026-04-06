import { updateTime } from "./background";

chrome.tabs.onActivated.addListener(function (tabId) {
  chrome.tabs.query({ "active": true }, function (tab) {
    const open_url = tab[0].url;
    const x_url = "https://x.com";
    if (open_url?.indexOf(x_url)) {
      updateTime();
    }
  });
});

function get_all_data() {
  chrome.storage.sync.get(null, (items) => {
    console.log('All sync data: ', items);
  })
};

document.getElementById('test_btn')?.addEventListener('click', get_all_data);
// 1秒ごとに時刻を更新
setInterval(updateTime, 1000);

