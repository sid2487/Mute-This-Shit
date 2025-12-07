const observer = new MutationObserver(() => {
  scanTweets();
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});

function getUserId() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["userId"], (result) => {
      resolve(result.userId);
    });
  });
}


function scanTweets() {
  const tweets = document.querySelectorAll("article");

  tweets.forEach(async (tweet) => {
    if (tweet.dataset.processed === "true") return;

    const img = tweet.querySelector('img[src*="twimg.com"], img[src*="pbs.twimg.com"]');
    if (!img) return;

    tweet.dataset.processed = "true";

    try {
      const base64 = await convertImageToBase64(img.src);
      checkImage(base64, tweet);
    } catch (err) {
      console.warn("Image conversion failed:", err);
    }
  });
}

function convertImageToBase64(url) {
  return fetch(url)
    .then(res => res.blob())
    .then(
      blob =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = reject;
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        })
    );
}

function hideTweet(tweetEl) {
  tweetEl.style.display = "none";
}

chrome.runtime.onMessage.addListener(async (msg) => {
  if (msg.action === "muteImage") {
    const imgEl = document.querySelector(`img[src*="${msg.src}"]`);
    if (!imgEl) return;

    const base64 = await convertImageToBase64(msg.src);

    await fetch("http://localhost:3000/api/save-hash", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64: base64, userId })
    });

    alert("Image muted successfully!");
  }
});

async function checkImage(base64, tweetEl) {
  const userId = await getUserId();

  try {
    const res = await fetch("http://localhost:3000/api/check-hash", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64: base64, userId })
    });
    console.warn("fetching with userId:", userId, "body:", base64.slice(0, 20));


    const data = await res.json();

    if (data.action === "hide") {
      hideTweet(tweetEl);
    }
  } catch (err) {
    console.error("checkImage failed:", err);
  }
}
