const sentences = [
  "Shijiazhuang is my hometown.",
  "It's the capital city of Hebei Province.",
  "It's in the north of China.",
  "Shijiazhuang is a big city now.",
  "But many years ago, it was a small village.",
  "There were simple houses and narrow streets then.",
  "But now there are many tall buildings and shopping malls.",
  "The roads are wide and beautiful.",
  "Shijiazhuang is famous for Xibaipo Village, Zhaozhou Bridge and Zhengding County.",
  "There are many sports parks in the city.",
  "I can play ping-pong and basketball with my friends in these parks.",
  "This is a nice city!",
  "And I love it!",
];

const blankData = [
  { sentence: "Shijiazhuang is my ______.", blank: "hometown", options: ["hometown", "capital", "village", "park"] },
  { sentence: "It's the ______ city of Hebei Province.", blank: "capital", options: ["small", "capital", "wide", "north"] },
  { sentence: "It's in the ______ of China.", blank: "north", options: ["south", "east", "north", "west"] },
  { sentence: "Shijiazhuang is a ______ city now.", blank: "big", options: ["simple", "narrow", "big", "old"] },
  { sentence: "Many years ago, it was a small ______.", blank: "village", options: ["bridge", "county", "village", "mall"] },
  { sentence: "There were simple ______ and narrow streets.", blank: "houses", options: ["roads", "houses", "parks", "sports"] },
  { sentence: "Now there are tall ______ and shopping malls.", blank: "buildings", options: ["villages", "buildings", "houses", "countries"] },
  { sentence: "The roads are wide and ______.", blank: "beautiful", options: ["narrow", "famous", "beautiful", "small"] },
  { sentence: "Shijiazhuang is ______ for Zhaozhou Bridge.", blank: "famous", options: ["popular", "famous", "lovely", "north"] },
  { sentence: "There are many sports ______ in the city.", blank: "parks", options: ["streets", "houses", "parks", "bridges"] },
  { sentence: "I can play ping-pong and ______.", blank: "basketball", options: ["football", "basketball", "volleyball", "tennis"] },
  { sentence: "I can play with my ______ in these parks.", blank: "friends", options: ["teachers", "parents", "friends", "brothers"] },
  { sentence: "This is a ______ city!", blank: "nice", options: ["big", "small", "nice", "narrow"] },
  { sentence: "And I ______ it!", blank: "love", options: ["like", "love", "know", "visit"] },
];

const fullText = "Shijiazhuang is my hometown. It's the capital city of Hebei Province. It's in the north of China. " +
  "Shijiazhuang is a big city now. But many years ago, it was a small village. " +
  "There were simple houses and narrow streets then. But now there are many tall buildings and shopping malls. " +
  "The roads are wide and beautiful. Shijiazhuang is famous for Xibaipo Village, Zhaozhou Bridge and Zhengding County. " +
  "There are many sports parks in the city. I can play ping-pong and basketball with my friends in these parks. " +
  "This is a nice city! And I love it!";

let stars = Number(localStorage.getItem("lessonStars") || 0);
let streak = Number(localStorage.getItem("lessonStreak") || 0);
let listenIndex = 0;
let blankIndex = 0;
let orderPicked = [];
let orderShuffled = [];
let lives = 3;
let orderTimerId = null;
let orderSeconds = 60;
let questListenCount = Number(localStorage.getItem("questListenCount") || 0);
let questBlankCount = Number(localStorage.getItem("questBlankCount") || 0);
let questOrderCount = Number(localStorage.getItem("questOrderCount") || 0);
let chestClaimed = localStorage.getItem("chestClaimed") === "true";
let listenUtterance = null;

const starCount = document.querySelector("#starCount");
const streakCount = document.querySelector("#streakCount");

function saveScore() {
  starCount.textContent = stars;
  streakCount.textContent = streak;
  localStorage.setItem("lessonStars", stars);
  localStorage.setItem("lessonStreak", streak);
  document.querySelector("#lifeHearts").textContent = "❤".repeat(lives) + "♡".repeat(3 - lives);
  updateAdventure();
}

function updateAdventure() {
  const level = Math.floor(stars / 20) + 1;
  const levelProgress = stars % 20 * 5;
  const names = ["单词小见习", "跟读勇士", "课文骑士", "英语大师"];
  document.querySelector("#levelNumber").textContent = `LV.${level}`;
  document.querySelector("#levelName").textContent = names[Math.min(level - 1, names.length - 1)];
  document.querySelector("#levelProgress").style.width = levelProgress + "%";

  questListenCount = Math.min(3, questListenCount);
  questBlankCount = Math.min(5, questBlankCount);
  questOrderCount = Math.min(1, questOrderCount);
  document.querySelector("#questListen").textContent = `${questListenCount}/3`;
  document.querySelector("#questBlank").textContent = `${questBlankCount}/5`;
  document.querySelector("#questOrder").textContent = `${questOrderCount}/1`;
  document.querySelector('[data-quest="listen"]').classList.toggle("done", questListenCount >= 3);
  document.querySelector('[data-quest="blank"]').classList.toggle("done", questBlankCount >= 5);
  document.querySelector('[data-quest="order"]').classList.toggle("done", questOrderCount >= 1);

  const completed = (questListenCount >= 3 ? 1 : 0) + (questBlankCount >= 5 ? 1 : 0) + (questOrderCount >= 1 ? 1 : 0);
  const chest = document.querySelector("#chestButton");
  chest.textContent = chestClaimed ? "🎁 已领取" : `🎁 宝箱 ${completed}/3`;
  chest.disabled = chestClaimed || completed < 3;
  localStorage.setItem("questListenCount", questListenCount);
  localStorage.setItem("questBlankCount", questBlankCount);
  localStorage.setItem("questOrderCount", questOrderCount);
}

function addStars(amount = 1) {
  stars += amount;
  saveScore();
  celebrate();
}

function celebrate() {
  const box = document.querySelector("#celebration");
  const colors = ["#ffc95c", "#5b7cf6", "#56c596", "#ef7da5", "#9b83d9"];
  for (let i = 0; i < 28; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = Math.random() * 100 + "%";
    piece.style.top = "-20px";
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = Math.random() * .25 + "s";
    box.appendChild(piece);
    setTimeout(() => piece.remove(), 1700);
  }
}

document.querySelectorAll(".mode-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".mode-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".game-panel").forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    document.querySelector("#" + tab.dataset.mode).classList.add("active");
    if (tab.dataset.mode !== "listen") stopListenSpeech();
    if (tab.dataset.mode === "order") startOrderTimer();
    if (tab.dataset.mode !== "order" && orderTimerId) clearInterval(orderTimerId);
  });
});

function updateListen() {
  document.querySelector("#currentSentence").textContent = sentences[listenIndex];
  document.querySelector("#sentenceNumber").textContent = listenIndex + 1;
  document.querySelector("#listenProgressText").textContent = `第 ${listenIndex + 1} / ${sentences.length} 句`;
  document.querySelector("#listenProgress").style.width = ((listenIndex + 1) / sentences.length * 100) + "%";
  document.querySelector("#listenPrev").disabled = listenIndex === 0;
}

function speak(text, rate = .9) {
  if (!("speechSynthesis" in window)) {
    alert("当前浏览器不支持朗读功能，请使用 Chrome 浏览器。");
    return;
  }
  stopListenSpeech();
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  utterance.pitch = 1.05;
  speechSynthesis.speak(utterance);
}

const listenPauseButton = document.querySelector("#listenPause");

function updateListenPlaybackControl() {
  const isActive = Boolean(listenUtterance);
  const isPaused = isActive && speechSynthesis.paused;
  listenPauseButton.disabled = !isActive;
  listenPauseButton.textContent = isPaused ? "▶ 继续" : "⏸ 暂停";
  listenPauseButton.setAttribute("aria-label", isPaused ? "继续朗读" : "暂停朗读");
}

function stopListenSpeech() {
  if (!listenUtterance) return;
  listenUtterance = null;
  speechSynthesis.cancel();
  updateListenPlaybackControl();
}

function speakListen(rate = .9) {
  if (!("speechSynthesis" in window)) {
    alert("当前浏览器不支持朗读功能，请使用 Chrome 浏览器。");
    return;
  }
  stopListenSpeech();
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(sentences[listenIndex]);
  utterance.lang = "en-US";
  utterance.rate = rate;
  utterance.pitch = 1.05;
  listenUtterance = utterance;
  utterance.onend = () => {
    if (listenUtterance === utterance) {
      listenUtterance = null;
      updateListenPlaybackControl();
    }
  };
  utterance.onerror = () => {
    if (listenUtterance === utterance) {
      listenUtterance = null;
      updateListenPlaybackControl();
    }
  };
  speechSynthesis.speak(utterance);
  updateListenPlaybackControl();
}

document.querySelector("#listenSpeak").addEventListener("click", () => speakListen());
document.querySelector("#listenSlow").addEventListener("click", () => speakListen(.55));
listenPauseButton.addEventListener("click", () => {
  if (!listenUtterance) return;
  if (speechSynthesis.paused) {
    speechSynthesis.resume();
  } else {
    speechSynthesis.pause();
  }
  updateListenPlaybackControl();
});
document.querySelector("#listenPrev").addEventListener("click", () => {
  if (listenIndex > 0) {
    stopListenSpeech();
    listenIndex--;
    updateListen();
  }
});
document.querySelector("#listenNext").addEventListener("click", () => {
  stopListenSpeech();
  streak++;
  questListenCount = Math.min(3, questListenCount + 1);
  if (streak > 0 && streak % 5 === 0) {
    addStars(5);
  }
  addStars(1);
  if (listenIndex < sentences.length - 1) {
    listenIndex++;
  } else {
    listenIndex = 0;
  }
  updateListen();
});

function shuffle(array) {
  return [...array].sort(() => Math.random() - .5);
}

function renderBlank() {
  const item = blankData[blankIndex];
  document.querySelector("#blankProgressText").textContent = `闯关 ${blankIndex + 1} / ${blankData.length}`;
  document.querySelector("#blankProgress").style.width = ((blankIndex + 1) / blankData.length * 100) + "%";
  document.querySelector("#blankSentence").innerHTML = item.sentence.replace("______", '<span class="blank-word">______</span>');
  document.querySelector("#blankFeedback").textContent = "";
  const options = document.querySelector("#blankOptions");
  options.innerHTML = "";
  shuffle(item.options).forEach(option => {
    const button = document.createElement("button");
    button.className = "option";
    button.textContent = option;
    button.addEventListener("click", () => checkBlank(button, option, item));
    options.appendChild(button);
  });
}

function checkBlank(button, option, item) {
  if (button.classList.contains("correct")) return;
  if (option === item.blank) {
    button.classList.add("correct");
    document.querySelector(".blank-word").textContent = item.blank;
    document.querySelector("#blankFeedback").textContent = "太棒了！答对了！";
    streak++;
    questBlankCount = Math.min(5, questBlankCount + 1);
    lives = Math.min(3, lives + 1);
    const combo = Math.min(5, streak);
    document.querySelector("#comboBanner").textContent = `连击中：${combo}×`;
    addStars(2 * combo);
    setTimeout(() => {
      blankIndex = (blankIndex + 1) % blankData.length;
      renderBlank();
    }, 900);
  } else {
    button.classList.add("wrong");
    document.querySelector("#blankFeedback").textContent = "再试一次，加油！";
    streak = 0;
    lives = Math.max(0, lives - 1);
    document.querySelector("#comboBanner").textContent = "连击中：1×";
    if (lives === 0) {
      document.querySelector("#blankFeedback").textContent = "生命值用完了！生命已自动补满，继续闯关！";
      lives = 3;
    }
    saveScore();
  }
}

function startOrderTimer() {
  if (orderTimerId) clearInterval(orderTimerId);
  orderSeconds = 60;
  const timer = document.querySelector("#orderTimer");
  timer.textContent = "⏱ 60";
  timer.classList.remove("danger");
  orderTimerId = setInterval(() => {
    orderSeconds--;
    timer.textContent = `⏱ ${orderSeconds}`;
    timer.classList.toggle("danger", orderSeconds <= 10);
    if (orderSeconds <= 0) {
      clearInterval(orderTimerId);
      orderTimerId = null;
      timer.textContent = "⌛ 时间到";
      document.querySelector("#orderFeedback").textContent = "时间到！重新打乱再挑战一次！";
      setupOrder(false);
    }
  }, 1000);
}

function setupOrder(restartTimer = true) {
  orderPicked = [];
  orderShuffled = shuffle(sentences.map((text, index) => ({ text, index })));
  document.querySelector("#orderPicked").innerHTML = "";
  document.querySelector("#orderFeedback").textContent = "";
  document.querySelector("#orderCheck").disabled = false;
  const source = document.querySelector("#orderSource");
  source.innerHTML = "";
  orderShuffled.forEach((item, cardIndex) => {
    const button = document.createElement("button");
    button.className = "order-card";
    button.textContent = item.text;
    button.dataset.index = item.index;
    button.addEventListener("click", () => pickOrder(cardIndex, button));
    source.appendChild(button);
  });
  if (restartTimer) startOrderTimer();
}

function pickOrder(cardIndex, button) {
  if (button.classList.contains("used")) return;
  button.classList.add("used");
  orderPicked.push(Number(button.dataset.index));
  const li = document.createElement("li");
  li.textContent = button.textContent;
  li.dataset.index = button.dataset.index;
  li.addEventListener("click", () => {
    const index = li.dataset.index;
    orderPicked = orderPicked.filter((v, i) => i !== orderPicked.indexOf(Number(index)));
    li.remove();
    document.querySelectorAll(".order-card").forEach(card => {
      if (card.dataset.index === index) card.classList.remove("used");
    });
  });
  document.querySelector("#orderPicked").appendChild(li);
}

document.querySelector("#orderShuffle").addEventListener("click", setupOrder);
document.querySelector("#orderCheck").addEventListener("click", () => {
  if (orderPicked.length !== sentences.length) {
    document.querySelector("#orderFeedback").textContent = "先把全部句子都选出来！";
    return;
  }
  const correct = orderPicked.every((value, index) => value === index);
  if (correct) {
    document.querySelector("#orderFeedback").textContent = "完美！课文顺序完全正确！";
    streak++;
    questOrderCount = 1;
    if (orderTimerId) clearInterval(orderTimerId);
    addStars(10);
  } else {
    document.querySelector("#orderFeedback").textContent = "顺序有一点不对，再调整一下吧！";
    streak = 0;
    saveScore();
  }
});

document.querySelector("#reciteReveal").addEventListener("click", event => {
  const text = document.querySelector("#reciteText");
  text.classList.toggle("hidden");
  event.currentTarget.textContent = text.classList.contains("hidden") ? "👀 查看全文" : "🙈 隐藏全文";
});
document.querySelector("#reciteSpeak").addEventListener("click", () => speak(fullText, .78));

document.querySelector("#chestButton").addEventListener("click", () => {
  if (document.querySelector("#chestButton").disabled) return;
  chestClaimed = true;
  localStorage.setItem("chestClaimed", "true");
  stars += 20;
  saveScore();
  celebrate();
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recordButton = document.querySelector("#recordButton");
const recordStatus = document.querySelector("#recordStatus");
const spokenResult = document.querySelector("#spokenResult");

if (!SpeechRecognition) {
  recordStatus.textContent = "该浏览器暂无语音识别，请用 Chrome 尝试";
  recordButton.disabled = true;
} else {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recordButton.addEventListener("click", () => {
    recognition.start();
  });
  recognition.addEventListener("start", () => {
    recordButton.classList.add("recording");
    recordStatus.textContent = "正在听你朗读……";
  });
  recognition.addEventListener("end", () => {
    recordButton.classList.remove("recording");
  });
  recognition.addEventListener("result", event => {
    const spoken = event.results[0][0].transcript;
    const normalize = text => text.toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/).filter(Boolean);
    const expectedWords = normalize(fullText);
    const spokenWords = normalize(spoken);
    const hits = spokenWords.filter(word => expectedWords.includes(word)).length;
    const score = Math.min(100, Math.round(hits / expectedWords.length * 100));
    spokenResult.innerHTML = `<strong>识别到：</strong>${spoken}<br><strong>背诵覆盖度：${score}%</strong>`;
    recordStatus.textContent = score >= 70 ? "太棒了，挑战成功！" : "继续加油，再背一遍！";
    if (score >= 70) {
      streak++;
      addStars(20);
      streak = Number(localStorage.getItem("lessonStreak") || streak);
    }
  });
  recognition.addEventListener("error", () => {
    recordStatus.textContent = "没有听清，可以再试一次";
  });
}

updateListen();
renderBlank();
setupOrder();
saveScore();
