chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["userId"], (result) => {
    if (!result.userId) {
      const newId = crypto.randomUUID();
      chrome.storage.local.set({ userId: newId });
      console.log("Generated new userId:", newId);
    }
  });

  chrome.contextMenus.create({
    id: "muteImage",
    title: "Mute this image",
    contexts: ["image"]
  });
});


chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "muteImage" && info.srcUrl) {
    chrome.tabs.sendMessage(tab.id, {
      action: "muteImage",
      src: info.srcUrl
    });
  }
});


