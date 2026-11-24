/* 전역 데이터 참조 */
const SONGS = window.SONGS;
const QUESTIONS = window.QUESTIONS;
const LABELS = window.LABELS;

const getEl = (id) => document.getElementById(id);

let step = 0;       // 현재 진행 중인 질문 인덱스
let answers = [];   // 사용자가 선택한 답변 기록

/* 화면 전환 처리 */
function showScreen(screenName) {
  const screens = document.querySelectorAll('.screen');
  screens.forEach((el) => el.classList.remove('active'));
  getEl('screen-' + screenName).classList.add('active');
}

/* 현재 단계의 질문과 5개 보기 버튼 생성 */
function renderQuestion() {
  const currentQ = QUESTIONS[step];
  getEl('step-label').textContent = `${step + 1} / ${QUESTIONS.length}`;
  getEl('progress-bar').style.width = `${(step / QUESTIONS.length) * 100}%`;
  getEl('question-text').textContent = currentQ.text;

  const optionBox = getEl('options');
  optionBox.innerHTML = '';

  currentQ.options.forEach((opt) => {
    const button = document.createElement('button');
    button.className = 'option';
    button.textContent = opt.label;
    optionBox.appendChild(button);
  });

  if (step === 0) {
    getEl('remaining').textContent = `전체 ${SONGS.length}곡 중에서 골라요`;
  }
  console.log(`[Debug] ${step + 1}번 질문 렌더링 완료`);
}
