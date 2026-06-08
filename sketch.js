let video;
let detector;
let detections = [];
let gameState = 'START'; // 狀態：START, PLAYING, FOUND
let targetItem = '';
let score = 0;
let startButton;
let nextButton;

// 定義容易在房間找到的物品清單 (COCO-SSD 支援標籤)
const treasureList = [
  { label: 'cell phone', name: '手機' },
  { label: 'cup', name: '杯子' },
  { label: 'bottle', name: '水瓶' },
  { label: 'keyboard', name: '鍵盤' },
  { label: 'mouse', name: '滑鼠' },
  { label: 'book', name: '書本' },
  { label: 'chair', name: '椅子' },
  { label: 'remote', name: '遙控器' },
  { label: 'scissors', name: '剪刀' },
  { label: 'toothbrush', name: '牙刷' }
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // 初始化攝影機
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  // 初始化物件偵測器 (使用 COCO-SSD 模型)
  detector = ml5.objectDetector('cocossd', modelReady);
  
  setupUI();
}

function modelReady() {
  console.log('模型已就緒！');
  detector.detect(video, gotDetections);
}

function gotDetections(error, results) {
  if (error) {
    console.error(error);
    return;
  }
  detections = results;
  
  // 如果正在遊戲中，檢查是否找到目標
  if (gameState === 'PLAYING') {
    for (let i = 0; i < detections.length; i++) {
      if (detections[i].label === targetItem.label && detections[i].confidence > 0.6) {
        gameState = 'FOUND';
        score++;
        nextButton.show();
      }
    }
  }
  
  detector.detect(video, gotDetections);
}

function setupUI() {
  // 開始按鈕
  startButton = createButton('開始遊戲');
  startButton.position(windowWidth / 2 - 50, windowHeight / 2 + 50);
  startButton.mousePressed(startGame);
  
  // 下一關按鈕
  nextButton = createButton('尋找下一個物品');
  nextButton.position(windowWidth / 2 - 70, windowHeight / 2 + 100);
  nextButton.mousePressed(nextLevel);
  nextButton.hide();
}

function startGame() {
  gameState = 'PLAYING';
  startButton.hide();
  nextLevel();
}

function nextLevel() {
  targetItem = random(treasureList);
  gameState = 'PLAYING';
  nextButton.hide();
}

function draw() {
  background(240);

  if (gameState === 'START') {
    drawStartScreen();
  } else {
    // 繪製攝影機畫面並置中
    push();
    translate(windowWidth / 2 - 320, windowHeight / 2 - 240);
    image(video, 0, 0, 640, 480);
    
    // 繪製偵測框
    for (let i = 0; i < detections.length; i++) {
      let obj = detections[i];
      stroke(0, 255, 0);
      strokeWeight(4);
      noFill();
      rect(obj.x, obj.y, obj.width, obj.height);
      noStroke();
      fill(0, 255, 0);
      textSize(18);
      text(obj.label, obj.x, obj.y - 10);
    }
    pop();

    drawGameUI();
  }
}

function drawStartScreen() {
  textAlign(CENTER, CENTER);
  fill(50);
  textSize(48);
  text('物件尋找獵人', windowWidth / 2, windowHeight / 2 - 50);
  textSize(20);
  text('準備好你的攝影機，尋找房間裡的寶藏！', windowWidth / 2, windowHeight / 2);
}

function drawGameUI() {
  textAlign(CENTER, TOP);
  fill(0);
  textSize(24);
  text(`得分: ${score}`, windowWidth / 2, 20);
  
  if (gameState === 'PLAYING') {
    fill(255, 0, 0);
    textSize(32);
    text(`請尋找: ${targetItem.name}`, windowWidth / 2, 60);
  } else if (gameState === 'FOUND') {
    fill(0, 150, 0);
    textSize(40);
    text('太棒了！你找到了！', windowWidth / 2, windowHeight / 2 - 280);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (startButton) {
    startButton.position(windowWidth / 2 - 50, windowHeight / 2 + 50);
  }
  if (nextButton) {
    nextButton.position(windowWidth / 2 - 70, windowHeight / 2 + 100);
  }
}