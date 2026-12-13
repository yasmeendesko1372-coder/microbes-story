const STORAGE_KEY = "microbes_story_progress_v2";
const totalScenes = 8;
const totalQuestions = 10;
const totalClues = 5;

let currentScene = 0;
let score = 0;
let answeredCount = 0;
const visitedScenes = new Set([0]);
const collectedClues = new Set();
const quizAnswers = {};
const decisionSelections = {};

const DEFAULT_PEER_NOTES = `• بيانات المجرّب (النمط العملي/التطبيقي C وشمولي D): «أعجبني مدخل التحقيق وجمع الأدلة الخمسة والمقاطع القصيرة (part1–part9) والخرائط الذهنية، لكنني لم أفهم في البداية الفارق السريع بين مسبب الدوسنتاريا ومسبب التايفود، وأقترح إبراز المقارنة في بطاقات واضحة وموقف عملي للثلاجة والنظافة.»
• التعديلات الثلاثة المنفذة مرتبة حسب الأثر:
1) الأثر الأول (التفاعل والقرارات): إضافة شريط أثر ديناميكي في بداية المشاهد وخاتمة تلخص النفع والضرر والوقاية عند اكتمال الأدلة والاختبار.
2) الأثر الثاني (قوة الحكاية والدقة العلمية): ربط مواقف واقعية (التربة، الزبادي والحرارة، الغذاء والماء الملوثين) بقرارات تفتح أدلة وتصحح الخطأ.
3) الأثر الثالث (مراعاة أنماط هيرمان): الجمع بين الخرائط الذهنية البصرية والمقاطع القصيرة وطبقة التشبيه الحياتي التطبيقي.`;

const clueTexts = {
  1: "الدليل 1: البكتيريا العقدية في جذور البقوليات وبكتيريا التحلل تدعمان النيتروجين وخصوبة التربة.",
  2: "الدليل 2: بكتيريا الزبادي تحوّل اللاكتوز لحمض اللاكتيك، وبنسليوم نوتاتم يرتبط بالبنسلين، والحفظ المناسب يحمي جودة الغذاء.",
  3: "الدليل 3: مرض الدوسنتاريا تسببه إنتاميبا هيستوليتيكا في الأمعاء الغليظة نتيجة غذاء ملوث.",
  4: "الدليل 4: مرض التايفود تسببه السالمونيلا التيفية عبر غذاء وماء ملوثين وتصاحبه حمى شديدة.",
  5: "الدليل 5: نظافة الغذاء والماء، وغسل اليدين جيداً، والمراجعة الطبية والعلاج المناسب أساس الوقاية."
};

const decisionFeedback = {
  1: {
    retry: "سيف: «تأمل دور البكتيريا العقدية على جذور البقوليات وبكتيريا التحلل في زيادة النيتروجين والخصوبة ثم أعد المحاولة.»",
    success: "سيف: «أحسنت! تم تسجيل الدليل (1/5): البكتيريا العقدية وبكتيريا التحلل تعززان خصوبة التربة.»"
  },
  2: {
    retry: "سيف: «راجع دور بكتيريا الزبادي وفطر بنسليوم نوتاتم وأثر الحرارة المرتفعة على الزبادي ثم اختر من جديد.»",
    success: "سيف: «ممتاز! تم تسجيل الدليل (2/5): توضيح النفع في الغذاء والدواء وأثر حرارة حفظ الزبادي.»"
  },
  3: {
    retry: "سيف: «الدوسنتاريا ترتبط بإنتاميبا هيستوليتيكا والأمعاء الغليظة والغذاء الملوث؛ جرّب اختياراً آخر.»",
    success: "سيف: «دقيق جداً! تم تسجيل الدليل (3/5): تحديد مسبب الدوسنتاريا ومكان إصابته.»"
  },
  4: {
    retry: "سيف: «ارجع لملاحظات التايفود؛ المسبب هو السالمونيلا التيفية والعدوى عبر غذاء وماء ملوثين مع حمى شديدة.»",
    success: "سيف: «رائع! تم تسجيل الدليل (4/5): تمييز التايفود بوضوح عن الدوسنتاريا.»"
  },
  5: {
    retry: "سيف: «الوقاية تبدأ بنظافة الغذاء والماء وغسل اليدين جيداً؛ اختر السلوك الوقائي الصحيح.»",
    success: "سيف: «اكتملت الأدلة (5/5)! هيا إلى التحدي النهائي لإغلاق ملف الميكروبات!»"
  }
};

const microbeRoleData = {
  yogurt: {
    title: "بكتيريا الزبادي وحفظ الغذاء في الثلاجة",
    desc: "تحوّل سكر اللاكتوز في اللبن إلى حمض اللاكتيك لصناعة الزبادي، بينما يؤثر تركه خارج التبريد في حرارة مرتفعة على خصائصه.",
    extra: "<strong>ملاحظة «ماذا لو؟»:</strong> حفظ الزبادي في الثلاجة يبطئ التغيرات غير المرغوبة مقارنة بتركه خارجها.",
    video: "media/part5.mp4"
  },
  penicillium: {
    title: "فطرا بنسليوم ريكفورتي وبنسليوم نوتاتم",
    desc: "يُستخدم فطر بنسليوم ريكفورتي في جبن الريكفورد، بينما يرتبط فطر بنسليوم نوتاتم باكتشاف البنسلين.",
    extra: "<strong>ملاحظة علمية:</strong> مثال واضح على توظيف الفطريات في الغذاء والدواء.",
    video: "media/part7.mp4"
  },
  yeast: {
    title: "فطر الخميرة في الخبز والفيتامينات",
    desc: "يدخل فطر الخميرة في صناعة الخبز ويمثل مصدراً للفيتامينات ومضادات الأكسدة.",
    extra: "<strong>ملاحظة حياتية:</strong> من أكثر الكائنات الدقيقة حضورًا في حياتنا اليومية.",
    video: "media/part6.mp4"
  }
};

function updateConsequenceBanners() {
  const s2 = document.getElementById("consequence-s2");
  if (s2) {
    if (collectedClues.has(1)) {
      s2.className = "story-consequence-banner";
      s2.textContent = "🔗 أثر القرار 1: بعدما سجلت الدليل الأول حول خصوبة التربة، ننتقل إلى دور الميكروبات النافعة في الغذاء والدواء وموقف الزبادي.";
    } else {
      s2.className = "story-consequence-banner pending";
      s2.textContent = "⚠️ تنبيه سيف: الدليل 1 لم يُفتح بعد؛ يمكنك العودة للمشهد 1 لفتحه أو متابعة استكشاف الغذاء والدواء.";
    }
  }

  const s4 = document.getElementById("consequence-s4");
  if (s4) {
    if (collectedClues.has(2)) {
      s4.className = "story-consequence-banner";
      s4.textContent = "🔗 أثر القرار 2: بعدما حددت دور الميكروبات النافعة وأثر الحرارة على الزبادي، نفحص الآن الميكروبات الضارة: الدوسنتاريا والتايفود.";
    } else {
      s4.className = "story-consequence-banner pending";
      s4.textContent = "⚠️ تنبيه سيف: يُستحسن إتمام القرار 2 أولاً لربط النفع بالضرر والوقاية.";
    }
  }

  const s5 = document.getElementById("consequence-s5");
  if (s5) {
    const has34 = collectedClues.has(3) && collectedClues.has(4);
    if (has34) {
      s5.className = "story-consequence-banner";
      s5.textContent = "🔗 أثر القرارين 3 و4: أصبحت تميّز بين الدوسنتاريا والتايفود؛ والآن نراجع الخريطتين ونحدد قرار الوقاية الخامس.";
    } else {
      s5.className = "story-consequence-banner pending";
      s5.textContent = "⚠️ تنبيه سيف: راجع القرارين 3 و4 لإكمال أدلة الأمراض الميكروبية قبل إغلاق ملف الوقاية.";
    }
  }
}

function saveStateToStorage() {
  try {
    const payload = {
      currentScene,
      score,
      answeredCount,
      visitedScenes: Array.from(visitedScenes),
      collectedClues: Array.from(collectedClues),
      quizAnswers,
      decisionSelections,
      studentName: document.getElementById("studentNameInput").value,
      peerNotes: document.getElementById("peerNotesInput").value
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {}
}

function applySavedQuizUI() {
  score = 0;
  answeredCount = 0;

  document.querySelectorAll(".quiz-item").forEach(item => {
    const qNum = Number(item.getAttribute("data-q"));
    const saved = quizAnswers[qNum];
    const btns = item.querySelectorAll(".quiz-options button");
    const feedback = item.querySelector(".feedback");
    const rationale = item.querySelector(".rationale");

    btns.forEach(b => {
      b.disabled = false;
      b.classList.remove("correct", "wrong");
    });
    feedback.textContent = "";
    if (rationale) rationale.style.display = "none";

    if (saved) {
      answeredCount += 1;
      if (saved.isCorrect) score += 1;
      btns.forEach(b => (b.disabled = true));
      const chosenBtn = btns[saved.choiceIndex];
      if (chosenBtn) {
        if (saved.isCorrect) {
          chosenBtn.classList.add("correct");
          feedback.textContent = "✅ أحسنت! إجابة صحيحة.";
          feedback.style.color = "#16a34a";
        } else {
          chosenBtn.classList.add("wrong");
          feedback.textContent = "❌ إجابة غير صحيحة، راجع التفسير العلمي بالأسفل.";
          feedback.style.color = "#dc2626";
        }
      }
      if (rationale) rationale.style.display = "block";
    }
  });
}

function applySavedDecisionsUI() {
  collectedClues.clear();
  [1, 2, 3, 4, 5].forEach(dId => {
    const buttons = document.querySelectorAll(`[id^="d${dId}-c"]`);
    const outcomeEl = document.getElementById(`d${dId}-outcome`);
    buttons.forEach(b => b.classList.remove("selected-correct", "selected-wrong"));
    if (outcomeEl) {
      outcomeEl.textContent = "";
      outcomeEl.className = "decision-outcome";
    }

    const saved = decisionSelections[dId];
    if (saved) {
      const btn = document.getElementById(`d${dId}-c${saved.choiceIndex}`);
      if (saved.isCorrect) {
        if (btn) btn.classList.add("selected-correct");
        collectedClues.add(dId);
        if (outcomeEl) {
          outcomeEl.textContent = decisionFeedback[dId].success;
          outcomeEl.className = "decision-outcome show-success";
        }
      } else {
        if (btn) btn.classList.add("selected-wrong");
        if (outcomeEl) {
          outcomeEl.textContent = decisionFeedback[dId].retry;
          outcomeEl.className = "decision-outcome show-retry";
        }
      }
    }
  });
  updateConsequenceBanners();
}

function loadStateFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);

    if (typeof data.studentName === "string") {
      document.getElementById("studentNameInput").value = data.studentName;
    }
    if (typeof data.peerNotes === "string" && data.peerNotes.trim() !== "") {
      document.getElementById("peerNotesInput").value = data.peerNotes;
    }
    if (Array.isArray(data.visitedScenes)) {
      visitedScenes.clear();
      data.visitedScenes.forEach(s => visitedScenes.add(Number(s)));
    }
    if (data.decisionSelections && typeof data.decisionSelections === "object") {
      Object.assign(decisionSelections, data.decisionSelections);
    }
    if (data.quizAnswers && typeof data.quizAnswers === "object") {
      Object.assign(quizAnswers, data.quizAnswers);
    }
    if (typeof data.currentScene === "number" && data.currentScene >= 0 && data.currentScene < totalScenes) {
      currentScene = data.currentScene;
    }

    applySavedDecisionsUI();
    applySavedQuizUI();
  } catch (e) {}
}

function pauseAllMedia() {
  document.querySelectorAll("video, audio").forEach(el => el.pause());
}

function updateJourneyProgress(index) {
  const percent = Math.round(((index + 1) / totalScenes) * 100);
  document.getElementById("journeyProgressBar").style.width = `${percent}%`;
  document.getElementById("stepIndicator").textContent = `الخطوة ${index + 1} من ${totalScenes} • ${percent}%`;
  document.getElementById("cluesHud").textContent = `🔎 الأدلة: ${collectedClues.size} / ${totalClues}`;
}

function goToScene(index) {
  pauseAllMedia();
  currentScene = index;
  visitedScenes.add(index);

  document.querySelectorAll(".scene").forEach((scene, i) => {
    scene.classList.toggle("active", i === index);
  });

  document.querySelectorAll(".nav-btn").forEach((btn, i) => {
    btn.classList.toggle("active", i === index);
  });

  updateJourneyProgress(index);
  updateConsequenceBanners();
  updateMissionReport();
  saveStateToStorage();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function makeDecision(decisionId, choiceIndex, isCorrect) {
  decisionSelections[decisionId] = { choiceIndex, isCorrect };
  applySavedDecisionsUI();
  document.getElementById("cluesHud").textContent = `🔎 الأدلة: ${collectedClues.size} / ${totalClues}`;
  updateMissionReport();
  saveStateToStorage();
}

function showMicrobeRole(key, btn) {
  document.querySelectorAll(".org-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  const data = microbeRoleData[key];
  document.getElementById("micTitle").textContent = data.title;
  document.getElementById("micDesc").textContent = data.desc;
  document.getElementById("micExtra").innerHTML = data.extra;

  const video = document.getElementById("micVideo");
  const source = document.getElementById("micVideoSrc");
  video.pause();
  source.src = data.video;
  video.load();
}

function toggleAppliedNote() {
  document.getElementById("appliedNote").classList.toggle("open");
}

function openLightbox(src, alt) {
  document.getElementById("lightboxImg").src = src;
  document.getElementById("lightboxImg").alt = alt;
  document.getElementById("lightboxCaption").textContent = alt;
  document.getElementById("lightboxModal").classList.add("open");
}

function closeLightbox() {
  document.getElementById("lightboxModal").classList.remove("open");
}

function handleStudentNameChange() {
  updateMissionReport();
  saveStateToStorage();
}

function updateQuizSummary() {
  document.getElementById("scoreDisplay").textContent = `النتيجة: ${score} / ${totalQuestions}`;
  document.getElementById("answeredDisplay").textContent = `تمت الإجابة على: ${answeredCount} من ${totalQuestions} أسئلة`;
  updateStarBanner();
  updateMissionReport();
}

function updateStarBanner() {
  const banner = document.getElementById("postQuizStarBanner");
  const starIcon = document.getElementById("quizStarIcon");
  const starTitle = document.getElementById("quizStarTitle");
  const starDesc = document.getElementById("quizStarDesc");

  if (answeredCount < totalQuestions) {
    banner.classList.remove("visible");
    return;
  }

  const percentage = Math.round((score / totalQuestions) * 100);
  banner.classList.add("visible");

  if (percentage >= 70) {
    starIcon.classList.remove("locked");
    starTitle.textContent = `🌟 مبروك! حصلت على النجمة الذهبية (${percentage}%)`;
    starDesc.textContent = "أتممت التحقيق والتحدي بنجاح! انتقل إلى تقرير المهمة لقراءة الخلاصة الختامية.";
  } else {
    starIcon.classList.add("locked");
    starTitle.textContent = `⭐ نجمة التميز بانتظارك (${percentage}%)`;
    starDesc.textContent = "أنهيت الأسئلة العشرة؛ يمكنك مراجعة التفسير العلمي وإعادة الاختبار للوصول إلى 70% فأكثر.";
  }
}

function checkAnswer(btn, isCorrect, choiceIndex) {
  const item = btn.closest(".quiz-item");
  const qNum = Number(item.getAttribute("data-q"));
  quizAnswers[qNum] = { choiceIndex, isCorrect };

  applySavedQuizUI();
  updateQuizSummary();
  saveStateToStorage();
}

function resetQuiz() {
  Object.keys(quizAnswers).forEach(k => delete quizAnswers[k]);
  applySavedQuizUI();
  updateQuizSummary();
  saveStateToStorage();
}

function resetFullJourney() {
  Object.keys(quizAnswers).forEach(k => delete quizAnswers[k]);
  Object.keys(decisionSelections).forEach(k => delete decisionSelections[k]);
  collectedClues.clear();
  visitedScenes.clear();
  visitedScenes.add(0);

  document.getElementById("studentNameInput").value = "";
  document.getElementById("peerNotesInput").value = DEFAULT_PEER_NOTES;
  document.getElementById("appliedNote").classList.remove("open");

  applySavedDecisionsUI();
  applySavedQuizUI();
  updateQuizSummary();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  goToScene(0);
}

function renderCluesNotebook() {
  const listEl = document.getElementById("cluesNotebookList");
  const sortedClues = Array.from(collectedClues).sort((a, b) => a - b);
  if (sortedClues.length === 0) {
    listEl.innerHTML = "<li>لم يتم فتح أي دليل بعد؛ ابدأ بقرارات القصة في المشاهد 1 إلى 4.</li>";
    return;
  }
  listEl.innerHTML = sortedClues.map(id => `<li>${clueTexts[id]}</li>`).join("");
}

function updateMissionReport() {
  const studentName = document.getElementById("studentNameInput").value.trim();
  const displayName = studentName || "مساعد المحقق";
  document.getElementById("reportStudentName").textContent =
    studentName ? `الطالب / الطالبة: ${studentName}` : "الطالب / الطالبة: غير محدد";

  const percentage = Math.round((score / totalQuestions) * 100);
  const quizDone = answeredCount === totalQuestions;
  const allCluesDone = collectedClues.size === totalClues;
  const passed = percentage >= 70 && quizDone && allCluesDone;

  renderCluesNotebook();

  const endingBox = document.getElementById("storyEndingBox");
  if (passed) {
    endingBox.innerHTML = `
      <p style="margin: 0 0 8px;"><span class="speaker-saif">سيف (خلاصة التحقيق):</span> «أحسنت يا ${displayName}! أثبتنا أن الميكروبات ليست كلها ضارة؛ ففي الزراعة والغذاء والدواء نجد نفعاً كبيراً مثل البكتيريا العقدية وبكتيريا التحلل والزبادي والخميرة والبنسلين.»</p>
      <p style="margin: 0 0 8px;"><span class="speaker-salma">سلمى:</span> «وفي المقابل، نفرّق بوضوح بين <strong>الدوسنتاريا</strong> (إنتاميبا هيستوليتيكا في الأمعاء الغليظة عبر غذاء ملوث) و<strong>التايفود</strong> (السالمونيلا التيفية عبر غذاء وماء ملوثين مع حمى شديدة).»</p>
      <p style="margin: 0;"><span class="speaker-farida">د. فريدة:</span> «وبنظافة الغذاء والماء وغسل اليدين والمراجعة الطبية نحمي أنفسنا ونغلق ملف اللغز بنجاح!»</p>
    `;
  } else if (quizDone || collectedClues.size > 0) {
    endingBox.innerHTML = `<span class="speaker-saif">سيف:</span> «نحن قريبون من إغلاق ملف الميكروبات يا ${displayName}! راجع دفتر الأدلة المفتوحة وأكمل أي قرار أو سؤال متبقٍ للوصول إلى 5/5 أدلة و70% فأكثر.»`;
  } else {
    endingBox.innerHTML = `<span class="speaker-saif">سيف:</span> «ما زال التحقيق مفتوحاً؛ أكمل نقاط القرار الخمس وأجب عن التحدي النهائي لنكتب خاتمة ملف الميكروبات!»`;
  }

  document.getElementById("reportScoreText").textContent =
    `الأدلة المجموعة: ${collectedClues.size} من 5 • درجة الاختبار: ${score} من 10 (${percentage}%) • الأسئلة المجابة: ${answeredCount} من 10`;

  document.getElementById("reportProgressBar").style.width = `${percentage}%`;

  const chip = document.getElementById("missionStatusChip");
  const reqBanner = document.getElementById("missionRequirementText");
  const reportStarIcon = document.getElementById("reportStarIcon");
  const reportStarHeading = document.getElementById("reportStarHeading");
  const reportStarCaption = document.getElementById("reportStarCaption");

  if (passed) {
    chip.textContent = "المهمة مكتملة";
    chip.className = "status-chip complete";
    reqBanner.textContent = "ممتاز! جمعت الأدلة الخمسة وحققت 70% فأكثر في الاختبار وأتممت مهمة الميكروبات.";
    reportStarIcon.classList.remove("locked");
    reportStarHeading.textContent = "⭐ وسام النجمة الذهبية: مكتمل ومُفعّل";
    reportStarCaption.textContent = `أحسنت! جمعت ${collectedClues.size}/5 أدلة وحققت ${score}/${totalQuestions} (${percentage}%).`;
  } else {
    chip.textContent = "المهمة غير مكتملة";
    chip.className = "status-chip incomplete";
    reqBanner.textContent = "اجمع الأدلة الخمسة من قرارات القصة وأجب عن جميع الأسئلة العشرة وحقق 70% فأكثر.";
    reportStarIcon.classList.add("locked");
    if (quizDone) {
      reportStarHeading.textContent = `⭐ وسام النجمة الذهبية: بحاجة لإكمال المتطلبات (${percentage}%)`;
      reportStarCaption.textContent = "تأكد من جمع كل الأدلة (5/5) وتحقيق 70% فأكثر في الاختبار لتفعيل النجمة الذهبية.";
    } else {
      reportStarHeading.textContent = "⭐ وسام النجمة الذهبية: بانتظار إتمام التحدي";
      reportStarCaption.textContent = "أكمل قرارات القصة والأسئلة العشرة وحقق 70% فأكثر للحصول على النجمة الذهبية.";
    }
  }

  const st0 = document.getElementById("st-0");
  if (st0) {
    st0.textContent = visitedScenes.has(0) ? "مكتمل" : "لم يكتمل";
    st0.className = visitedScenes.has(0) ? "station-state done" : "station-state";
  }

  const st2 = document.getElementById("st-2");
  if (st2) {
    const done = collectedClues.has(1);
    st2.textContent = done ? "الدليل 1 مكتمل" : "بانتظار القرار 1";
    st2.className = done ? "station-state done" : "station-state";
  }

  const st3 = document.getElementById("st-3");
  if (st3) {
    const done = collectedClues.has(2);
    st3.textContent = done ? "الدليل 2 مكتمل" : "بانتظار القرار 2";
    st3.className = done ? "station-state done" : "station-state";
  }

  const st4 = document.getElementById("st-4");
  if (st4) {
    const c3 = collectedClues.has(3) ? 1 : 0;
    const c4 = collectedClues.has(4) ? 1 : 0;
    const sum = c3 + c4;
    st4.textContent = sum === 2 ? "الأدلة 3 و4 مكتملة" : `مكتمل (${sum}/2 قرار)`;
    st4.className = sum === 2 ? "station-state done" : "station-state";
  }

  const st5 = document.getElementById("st-5");
  if (st5) {
    const done = collectedClues.has(5);
    st5.textContent = done ? "الدليل 5 مكتمل" : "بانتظار القرار 5";
    st5.className = done ? "station-state done" : "station-state";
  }

  const quizStateEl = document.getElementById("st-6");
  if (quizStateEl) {
    if (quizDone) {
      quizStateEl.textContent = `مكتمل (${score}/${totalQuestions})`;
      quizStateEl.className = "station-state done";
    } else if (answeredCount > 0) {
      quizStateEl.textContent = `قيد الإنجاز (${answeredCount}/${totalQuestions})`;
      quizStateEl.className = "station-state";
    } else {
      quizStateEl.textContent = "لم يكتمل";
      quizStateEl.className = "station-state";
    }
  }
}

loadStateFromStorage();
goToScene(currentScene);
updateQuizSummary();