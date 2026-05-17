let array = [];
let isSorting = false;
let shouldStop = false;
let selectedAlgo = 'bubble';
let delay = 50;
let comparisonsCount = 0;
let swapsCount = 0;
let startTime = null;

const algoInfo = {
  bubble: {
    complexity: 'O(n²)',
    desc: 'Bubble Sort repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order. Simple but inefficient for large datasets.'
  },
  merge: {
    complexity: 'O(n log n)',
    desc: 'Merge Sort divides the array in half, sorts each half recursively, then merges them back together. Efficient and stable — one of the best general-purpose sorting algorithms.'
  },
  selection: {
    complexity: 'O(n²)',
    desc: 'Selection Sort finds the minimum element from the unsorted part and puts it at the beginning. Simple to understand but inefficient on large lists.'
  },
  insertion: {
    complexity: 'O(n²)',
    desc: 'Insertion Sort builds the sorted array one element at a time by inserting each new element into its correct position. Very efficient for small or nearly sorted datasets.'
  }
};

function selectAlgo(algo, btn) {
  selectedAlgo = algo;
  document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('complexity').textContent = algoInfo[algo].complexity;
  document.getElementById('algoInfo').textContent = algoInfo[algo].desc;
}

function updateSize() {
  const size = document.getElementById('sizeSlider').value;
  document.getElementById('sizeVal').textContent = size;
  generateArray();
}

function updateSpeed() {
  const speed = parseInt(document.getElementById('speedSlider').value);
  const labels = ['', 'Very Slow', 'Slow', 'Medium', 'Fast', 'Very Fast'];
  const delays = [0, 200, 100, 50, 15, 1];
  document.getElementById('speedVal').textContent = labels[speed];
  delay = delays[speed];
}

function generateArray() {
  if (isSorting) return;
  const size = parseInt(document.getElementById('sizeSlider').value);
  array = Array.from({ length: size }, () => Math.floor(Math.random() * 280) + 20);
  comparisonsCount = 0;
  swapsCount = 0;
  document.getElementById('comparisons').textContent = '0';
  document.getElementById('swaps').textContent = '0';
  document.getElementById('timeElapsed').textContent = '0ms';
  renderArray(array, [], [], []);
}

function renderArray(arr, comparing = [], swapping = [], sorted = []) {
  const viz = document.getElementById('visualizer');
  viz.innerHTML = '';
  const maxVal = Math.max(...arr);
  arr.forEach((val, i) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = `${(val / maxVal) * 100}%`;
    if (sorted.includes(i)) bar.classList.add('sorted');
    else if (swapping.includes(i)) bar.classList.add('swapping');
    else if (comparing.includes(i)) bar.classList.add('comparing');
    viz.appendChild(bar);
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function startSort() {
  if (isSorting) return;
  isSorting = true;
  shouldStop = false;
  comparisonsCount = 0;
  swapsCount = 0;
  startTime = Date.now();
  document.getElementById('sortBtn').disabled = true;
  document.getElementById('stopBtn').disabled = false;
  document.getElementById('sizeSlider').disabled = true;

  if (selectedAlgo === 'bubble') await bubbleSort();
  else if (selectedAlgo === 'merge') await mergeSort();
  else if (selectedAlgo === 'selection') await selectionSort();
  else if (selectedAlgo === 'insertion') await insertionSort();

  if (!shouldStop) renderArray(array, [], [], array.map((_, i) => i));

  isSorting = false;
  document.getElementById('sortBtn').disabled = false;
  document.getElementById('stopBtn').disabled = true;
  document.getElementById('sizeSlider').disabled = false;
}

function stopSort() {
  shouldStop = true;
}

function updateStats() {
  document.getElementById('comparisons').textContent = comparisonsCount;
  document.getElementById('swaps').textContent = swapsCount;
  if (startTime) {
    document.getElementById('timeElapsed').textContent = `${Date.now() - startTime}ms`;
  }
}

async function bubbleSort() {
  const n = array.length;
  const sorted = [];
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (shouldStop) return;
      comparisonsCount++;
      renderArray(array, [j, j + 1], [], sorted);
      updateStats();
      await sleep(delay);
      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        swapsCount++;
        renderArray(array, [], [j, j + 1], sorted);
        updateStats();
        await sleep(delay);
      }
    }
    sorted.push(n - 1 - i);
  }
  sorted.push(0);
}

async function selectionSort() {
  const n = array.length;
  const sorted = [];
  for (let i = 0; i < n; i++) {
    if (shouldStop) return;
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (shouldStop) return;
      comparisonsCount++;
      renderArray(array, [j, minIdx], [], sorted);
      updateStats();
      await sleep(delay);
      if (array[j] < array[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [array[i], array[minIdx]] = [array[minIdx], array[i]];
      swapsCount++;
      renderArray(array, [], [i, minIdx], sorted);
      updateStats();
      await sleep(delay);
    }
    sorted.push(i);
  }
}

async function insertionSort() {
  const n = array.length;
  const sorted = [0];
  for (let i = 1; i < n; i++) {
    if (shouldStop) return;
    let key = array[i];
    let j = i - 1;
    while (j >= 0 && array[j] > key) {
      if (shouldStop) return;
      comparisonsCount++;
      array[j + 1] = array[j];
      swapsCount++;
      renderArray(array, [j, j + 1], [], sorted);
      updateStats();
      await sleep(delay);
      j--;
    }
    array[j + 1] = key;
    sorted.push(i);
  }
}

async function mergeSort() {
  await mergeSortHelper(0, array.length - 1);
}

async function mergeSortHelper(left, right) {
  if (shouldStop || left >= right) return;
  const mid = Math.floor((left + right) / 2);
  await mergeSortHelper(left, mid);
  await mergeSortHelper(mid + 1, right);
  await merge(left, mid, right);
}

async function merge(left, mid, right) {
  const leftArr = array.slice(left, mid + 1);
  const rightArr = array.slice(mid + 1, right + 1);
  let i = 0, j = 0, k = left;
  while (i < leftArr.length && j < rightArr.length) {
    if (shouldStop) return;
    comparisonsCount++;
    renderArray(array, [k], [], []);
    updateStats();
    await sleep(delay);
    if (leftArr[i] <= rightArr[j]) {
      array[k++] = leftArr[i++];
    } else {
      array[k++] = rightArr[j++];
    }
    swapsCount++;
  }
  while (i < leftArr.length) { array[k++] = leftArr[i++]; }
  while (j < rightArr.length) { array[k++] = rightArr[j++]; }
}

window.onload = () => {
  generateArray();
  document.getElementById('complexity').textContent = algoInfo.bubble.complexity;
  document.getElementById('algoInfo').textContent = algoInfo.bubble.desc;
};