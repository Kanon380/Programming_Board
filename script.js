const MAX_STUDENTS = 6;

const defaultStudent = (index) => ({
  name: "", goal: "", typingScore: "", typingAchieved: false, points: 0, pointHistory: [], achieved: false, attended: false,
  id: `${Date.now()}-${index}-${Math.random().toString(16).slice(2)}`,
});

// 個人情報をブラウザに残さないため、状態はページを開いている間だけ保持します。
let state = { students: [defaultStudent(0)] };
const grid = document.querySelector("#studentGrid");
const template = document.querySelector("#studentCardTemplate");
const addButton = document.querySelector("#addStudent");
const removeButton = document.querySelector("#removeStudent");
const countOutput = document.querySelector("#studentCount");

function updateSummary() {
  const { students } = state;
  const attended = students.filter((student) => student.attended).length;
  const achieved = students.filter((student) => student.achieved).length;
  countOutput.textContent = `${students.length}人`;
  document.querySelector("#visibleSummary").textContent = `${students.length}人`;
  document.querySelector("#unattendedSummary").textContent = `${students.length - attended}人`;
  document.querySelector("#achievedSummary").textContent = `${achieved}人`;
  addButton.disabled = students.length >= MAX_STUDENTS;
  removeButton.disabled = students.length <= 1;
}

function render() {
  grid.replaceChildren();
  state.students.forEach((student, index) => {
    const card = template.content.firstElementChild.cloneNode(true);
    const name = card.querySelector(".student-name");
    const goal = card.querySelector(".student-goal");
    const score = card.querySelector(".typing-score");
    const typingAchievedButton = card.querySelector(".typing-achieved-button");
    const reason = card.querySelector(".point-reason");
    const points = card.querySelector(".point-value");
    const minus = card.querySelector(".point-minus");
    const plus = card.querySelector(".point-plus");
    const goalButton = card.querySelector(".goal-button");
    const attendButton = card.querySelector(".attend-button");
    const badge = card.querySelector(".status-badge");
    const history = card.querySelector(".point-history");
    card.querySelector(".student-number").textContent = `生徒 ${index + 1}`;
    name.value = student.name;
    goal.value = student.goal;
    score.value = student.typingScore;
    points.textContent = student.points;
    minus.disabled = student.points <= 0;
    plus.disabled = true;
    card.classList.toggle("needs-attention", !student.attended);
    card.classList.toggle("is-achieved", student.achieved);
    badge.textContent = student.attended ? "対応済み" : "未対応";
    badge.classList.toggle("attended", student.attended);
    goalButton.textContent = student.achieved ? "✓ 目標達成" : "目標を達成にする";
    goalButton.classList.toggle("achieved", student.achieved);
    attendButton.textContent = student.attended ? "✓ 対応済み" : "対応済みにする";
    attendButton.classList.toggle("attended", student.attended);
    typingAchievedButton.textContent = student.typingAchieved ? "✓ スコア達成" : "スコア達成にする";
    typingAchievedButton.classList.toggle("achieved", student.typingAchieved);
    typingAchievedButton.disabled = student.typingScore === "";
    if (student.pointHistory.length) {
      history.hidden = false;
      const list = history.querySelector("ul");
      const toggle = history.querySelector(".point-history-toggle");
      toggle.textContent = `星の記録（${student.pointHistory.length}件）`;
      student.pointHistory.slice().reverse().forEach((record) => {
        const item = document.createElement("li");
        item.textContent = `${record.change > 0 ? "＋" : "−"}1：${record.reason}`;
        list.append(item);
      });
      toggle.addEventListener("click", () => {
        const willOpen = list.hidden;
        list.hidden = !willOpen;
        toggle.setAttribute("aria-expanded", String(willOpen));
      });
    }
    name.addEventListener("input", (event) => updateStudent(index, { name: event.target.value }));
    goal.addEventListener("input", (event) => updateStudent(index, { goal: event.target.value }));
    score.addEventListener("input", (event) => {
      const numericScore = Math.min(9999, Math.max(0, Number(event.target.value)));
      const value = event.target.value === "" ? "" : String(numericScore);
      event.target.value = value;
      typingAchievedButton.disabled = value === "";
      updateStudent(index, { typingScore: value });
    });
    typingAchievedButton.addEventListener("click", () => updateStudent(index, { typingAchieved: !student.typingAchieved }, true));
    const updatePointButtons = () => {
      const selectedType = reason.selectedOptions[0]?.parentElement.label;
      const canUseEitherDirection = selectedType === "その他";
      minus.disabled = student.points <= 0 || (selectedType !== "マイナス内容" && !canUseEitherDirection);
      plus.disabled = selectedType !== "プラス内容" && !canUseEitherDirection;
    };
    reason.addEventListener("change", updatePointButtons);
    minus.addEventListener("click", () => adjustPoints(index, -1, reason.value));
    plus.addEventListener("click", () => adjustPoints(index, 1, reason.value));
    goalButton.addEventListener("click", () => updateStudent(index, { achieved: !student.achieved }, true));
    attendButton.addEventListener("click", () => updateStudent(index, { attended: !student.attended }, true));
    grid.append(card);
  });
  updateSummary();
}

function updateStudent(index, changes, shouldRender = false) {
  state.students[index] = { ...state.students[index], ...changes };
  if (shouldRender) render(); else updateSummary();
}

function adjustPoints(index, change, reason) {
  const cleanReason = reason;
  const student = state.students[index];
  if (!cleanReason || (change < 0 && student.points <= 0)) return;
  updateStudent(index, {
    points: Math.max(0, student.points + change),
    pointHistory: [...student.pointHistory, { change, reason: cleanReason }],
  }, true);
}

addButton.addEventListener("click", () => {
  if (state.students.length < MAX_STUDENTS) { state.students.push(defaultStudent(state.students.length)); render(); }
});
removeButton.addEventListener("click", () => {
  if (state.students.length > 1) { state.students.pop(); render(); }
});

render();
