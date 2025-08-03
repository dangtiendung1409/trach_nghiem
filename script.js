// Quiz App JavaScript
class QuizApp {
  constructor() {
    this.quizData = null;
    this.filteredQuizQuestions = [];
    this.currentQuestionIndex = 0;
    this.userAnswers = [];
    this.isSubmitted = false;
    this.isPracticeMode = false;
    this.markedQuestions = new Set();
    this.answeredQuestions = new Set();
    this.shuffledQuestions = []; // Lưu trữ câu hỏi đã xáo trộn
    this.shuffledOptions = []; // Lưu trữ đáp án đã xáo trộn

    // Timer properties
    this.timer = null;
    this.timeRemaining = 0;
    this.totalTime = 0;
    this.isTimerRunning = false;

    this.initializeEventListeners();
  }

  initializeEventListeners() {
    // File input change event
    document.getElementById("jsonFile").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        this.readJSONFile(file);
      }
    });

    // Topic select change event
    document.getElementById("topicSelect").addEventListener("change", () => {
      this.showQuizInfo();
    });

    // Preset quiz select change event - tự động tải khi chọn
    document
      .getElementById("presetQuizSelect")
      .addEventListener("change", (e) => {
        const fileInputContainer =
          document.getElementById("jsonFile").parentElement;
        const startButtonsContainer = document.getElementById(
          "startButtonsContainer"
        );

        if (e.target.value) {
          // Ẩn phần input file khi chọn preset
          fileInputContainer.style.display = "none";
          // Hiển thị 2 button
          startButtonsContainer.style.display = "block";
          this.loadPresetQuiz();
        } else {
          // Hiển thị lại phần input file khi không chọn gì
          fileInputContainer.style.display = "block";
          startButtonsContainer.style.display = "none";
        }
      });

    // Thêm event listener cho các nút
    document.getElementById("startQuizBtn").addEventListener("click", () => {
      this.loadQuiz();
    });
    document
      .getElementById("startPracticeBtn")
      .addEventListener("click", () => {
        this.startPracticeMode();
      });
    document.getElementById("loadPresetBtn").addEventListener("click", () => {
      this.loadPresetQuiz();
    });
    document.getElementById("prevBtn").addEventListener("click", () => {
      this.previousQuestion();
    });
    document.getElementById("nextBtn").addEventListener("click", () => {
      this.nextQuestion();
    });
    document.getElementById("prevBtn2").addEventListener("click", () => {
      this.previousQuestion();
    });
    document.getElementById("nextBtn2").addEventListener("click", () => {
      this.nextQuestion();
    });
    document.getElementById("submitBtn").addEventListener("click", () => {
      this.submitQuiz();
    });
    document
      .getElementById("reviewAnswersBtn")
      .addEventListener("click", () => {
        console.log("Nút 'Xem lại đáp án' trong kết quả đã được nhấp.");
        this.reviewAnswers();
      });
    document.getElementById("restartQuizBtn").addEventListener("click", () => {
      console.log("Nút 'Làm lại' trong kết quả đã được nhấp.");
      this.restartQuiz();
    });
    document
      .getElementById("markForReviewBtn")
      .addEventListener("click", () => {
        this.toggleMarkForReview();
      });
    document.getElementById("reviewMarkedBtn").addEventListener("click", () => {
      this.reviewMarkedQuestions();
    });
    document.getElementById("reshuffleBtn").addEventListener("click", () => {
      this.reshuffleQuestions();
    });
    document.getElementById("showOrderBtn").addEventListener("click", () => {
      this.showQuestionOrder();
    });

    // Nút tải file khác
    document
      .getElementById("loadAnotherFileBtn")
      .addEventListener("click", () => {
        this.resetFileInput();
      });

    // Thêm event listeners cho các nút trong phần quizInfo
    document
      .getElementById("reviewAnswersInfoBtn")
      .addEventListener("click", () => {
        console.log("Nút 'Xem lại đáp án' trong quizInfo đã được nhấp.");
        this.reviewAnswers();
      });
    document
      .getElementById("restartQuizInfoBtn")
      .addEventListener("click", () => {
        console.log("Nút 'Làm lại trắc nghiệm' trong quizInfo đã được nhấp.");
        this.restartQuiz();
      });
  }

  // Đọc file JSON
  readJSONFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        this.quizData = JSON.parse(e.target.result);
        this.transformQuizData();
        this.validateQuizData();
        this.showQuizInfo();
        this.populateTopicsDropdown();
        document
          .getElementById("topicSelectionContainer")
          .classList.remove("d-none");

        // Hiển thị 2 button khi tải file thành công
        const fileInputContainer =
          document.getElementById("jsonFile").parentElement;
        const startButtonsContainer = document.getElementById(
          "startButtonsContainer"
        );
        fileInputContainer.style.display = "none";
        startButtonsContainer.style.display = "block";

        this.showNotification("File JSON đã được tải thành công!", "success");
      } catch (error) {
        console.error("JSON parsing error:", error);
        this.showDetailedError(error, e.target.result);
      }
    };
    reader.onerror = () => {
      this.showNotification("Lỗi: Không thể đọc file!", "error");
    };
    reader.readAsText(file);
  }

  // Populate topics dropdown
  populateTopicsDropdown() {
    const topicSelect = document.getElementById("topicSelect");
    topicSelect.innerHTML = '<option value="all">Tất cả chủ đề</option>';

    const topics = new Set();
    this.quizData.questions.forEach((q) => {
      if (q.topic) {
        topics.add(q.topic);
      }
    });

    Array.from(topics)
      .sort()
      .forEach((topic) => {
        const option = document.createElement("option");
        option.value = topic;
        option.textContent = topic;
        topicSelect.appendChild(option);
      });
  }

  // Chuyển đổi dữ liệu JSON từ định dạng cũ sang mới (nếu cần)
  transformQuizData() {
    if (!this.quizData || !this.quizData.questions) return;

    this.quizData.questions.forEach((question) => {
      // Nếu có trường 'answer' (dạng chữ cái) và chưa có 'correctAnswer' (dạng số)
      if (
        question.answer !== undefined &&
        question.correctAnswer === undefined
      ) {
        const answerLetter = String(question.answer).toUpperCase();
        const optionIndex = answerLetter.charCodeAt(0) - "A".charCodeAt(0);

        if (optionIndex >= 0 && optionIndex < question.options.length) {
          question.correctAnswer = optionIndex;
        } else {
          // Đặt một giá trị không hợp lệ để validation sau đó bắt được
          question.correctAnswer = -1;
        }
        delete question.answer; // Xóa trường 'answer' cũ
      }
    });
  }

  // Hiển thị lỗi chi tiết
  showDetailedError(error, jsonContent) {
    let errorMessage = "Lỗi: File JSON không hợp lệ!";

    if (error instanceof SyntaxError) {
      errorMessage = `Lỗi cú pháp JSON: ${error.message}`;

      // Tìm vị trí lỗi
      const match = error.message.match(/position (\d+)/);
      if (match) {
        const position = parseInt(match[1]);
        const lines = jsonContent.split("\n");
        let currentPos = 0;
        let lineNumber = 1;
        let columnNumber = 1;

        for (let i = 0; i < lines.length; i++) {
          const lineLength = lines[i].length + 1; // +1 for newline
          if (currentPos + lineLength > position) {
            lineNumber = i + 1;
            columnNumber = position - currentPos + 1;
            break;
          }
          currentPos += lineLength;
        }

        errorMessage += `\nLỗi tại dòng ${lineNumber}, cột ${columnNumber}`;
      }
    } else if (error.message) {
      errorMessage = `Lỗi validation: ${error.message}`;
    }

    this.showNotification(errorMessage, "error");

    // Hiển thị chi tiết trong console
    console.error("JSON Content:", jsonContent);
    console.error("Error details:", error);
  }

  // Kiểm tra tính hợp lệ của dữ liệu
  validateQuizData() {
    // Kiểm tra cấu trúc cơ bản
    if (!this.quizData) {
      throw new Error("Dữ liệu JSON trống");
    }

    if (typeof this.quizData !== "object") {
      throw new Error("Dữ liệu phải là một object");
    }

    // Kiểm tra mảng questions
    if (!this.quizData.questions) {
      throw new Error("Thiếu trường 'questions'");
    }

    if (!Array.isArray(this.quizData.questions)) {
      throw new Error("Trường 'questions' phải là một mảng");
    }

    if (this.quizData.questions.length === 0) {
      throw new Error("Mảng 'questions' không được rỗng");
    }

    // Kiểm tra từng câu hỏi
    this.quizData.questions.forEach((question, index) => {
      if (!question || typeof question !== "object") {
        throw new Error(`Câu hỏi ${index + 1}: phải là một object`);
      }

      if (!question.question || typeof question.question !== "string") {
        throw new Error(
          `Câu hỏi ${index + 1}: thiếu hoặc sai kiểu dữ liệu trường 'question'`
        );
      }

      if (!question.options) {
        throw new Error(`Câu hỏi ${index + 1}: thiếu trường 'options'`);
      }

      if (!Array.isArray(question.options)) {
        throw new Error(
          `Câu hỏi ${index + 1}: trường 'options' phải là một mảng`
        );
      }

      if (question.options.length < 2) {
        throw new Error(`Câu hỏi ${index + 1}: phải có ít nhất 2 đáp án`);
      }

      if (question.options.length > 10) {
        throw new Error(`Câu hỏi ${index + 1}: không được có quá 10 đáp án`);
      }

      // Kiểm tra correctAnswer
      if (
        question.correctAnswer === undefined ||
        question.correctAnswer === null
      ) {
        throw new Error(
          `Câu hỏi ${index + 1}: thiếu trường "correctAnswer" hoặc "answer"`
        );
      }

      if (typeof question.correctAnswer !== "number") {
        throw new Error(
          `Câu hỏi ${index + 1}: trường "correctAnswer" phải là số`
        );
      }

      if (
        question.correctAnswer < 0 ||
        question.correctAnswer >= question.options.length
      ) {
        throw new Error(
          `Câu hỏi ${
            index + 1
          }: "correctAnswer" có giá trị không hợp lệ. Vui lòng kiểm tra lại. Đáp án đúng phải từ 0 đến ${
            question.options.length - 1
          } hoặc là một chữ cái hợp lệ (A, B, C...).`
        );
      }

      // Kiểm tra các đáp án không được rỗng
      question.options.forEach((option, optIndex) => {
        if (!option || typeof option !== "string" || option.trim() === "") {
          throw new Error(
            `Câu hỏi ${index + 1}, đáp án ${optIndex + 1}: không được rỗng`
          );
        }
      });
    });

    // Kiểm tra các trường tùy chọn
    if (this.quizData.title && typeof this.quizData.title !== "string") {
      throw new Error("Trường 'title' phải là chuỗi");
    }

    if (
      this.quizData.description &&
      typeof this.quizData.description !== "string"
    ) {
      throw new Error("Trường 'description' phải là chuỗi");
    }

    if (
      this.quizData.timeLimit !== undefined &&
      (typeof this.quizData.timeLimit !== "number" ||
        this.quizData.timeLimit <= 0)
    ) {
      throw new Error("Trường 'timeLimit' phải là số dương");
    }

    // Validate topic field
    this.quizData.questions.forEach((question, index) => {
      if (question.topic !== undefined && typeof question.topic !== "string") {
        throw new Error(`Câu hỏi ${index + 1}: trường "topic" phải là chuỗi`);
      }
    });
  }

  // Hiển thị thông tin bài trắc nghiệm
  showQuizInfo() {
    const quizInfo = document.getElementById("quizInfo");
    const quizDetails = document.getElementById("quizDetails");
    const selectedTopic = document.getElementById("topicSelect").value;

    this.filterQuestionsByTopic(selectedTopic);
    const displayQuestions =
      this.filteredQuizQuestions.length > 0
        ? this.filteredQuizQuestions
        : this.quizData.questions;

    quizDetails.innerHTML = `
            <p><strong>Tiêu đề:</strong> ${
              this.quizData.title || "Không có tiêu đề"
            }</p>
            <p><strong>Mô tả:</strong> ${
              this.quizData.description || "Không có mô tả"
            }</p>
            ${
              this.quizData.chapter
                ? `<p><strong>Chương:</strong> ${this.quizData.chapter}</p>`
                : ""
            }
            <p><strong>Số câu hỏi (tất cả):</strong> ${
              this.quizData.questions.length
            }</p>
            ${
              selectedTopic !== "all"
                ? `<p><strong>Số câu hỏi (chủ đề đã chọn):</strong> ${this.filteredQuizQuestions.length}</p>`
                : ""
            }
            ${
              this.quizData.timeLimit
                ? `<p><strong>Thời gian:</strong> ${this.quizData.timeLimit} phút</p>`
                : ""
            }
        `;

    quizInfo.classList.remove("d-none");
    quizInfo.classList.add("fade-in");
  }

  // Lọc câu hỏi theo chủ đề
  filterQuestionsByTopic(topic) {
    if (topic === "all") {
      this.filteredQuizQuestions = [...this.quizData.questions];
    } else {
      this.filteredQuizQuestions = this.quizData.questions.filter(
        (q) => q.topic === topic
      );
    }
  }

  // Reset bài trắc nghiệm
  resetQuiz() {
    this.currentQuestionIndex = 0;

    // Xác định độ dài mảng userAnswers dựa trên chế độ
    const questionsLength = this.isPracticeMode
      ? this.filteredQuizQuestions.length
      : this.quizData.questions.length;

    this.userAnswers = new Array(questionsLength).fill(null);
    this.isSubmitted = false;
    this.markedQuestions.clear();
    this.answeredQuestions.clear();
    this.shuffledQuestions = []; // Xóa dữ liệu xáo trộn
    this.shuffledOptions = []; // Xóa dữ liệu xáo trộn

    // Reset timer
    this.resetTimer();

    // Ẩn kết quả
    const resultsContainer = document.getElementById("resultsContainer");
    if (resultsContainer) {
      resultsContainer.classList.add("d-none");
    }

    // Hiển thị câu hỏi
    const quizContainer = document.getElementById("quizContainer");
    const questionContainer = document.getElementById("questionContainer");
    if (quizContainer) quizContainer.classList.add("d-none");
    if (questionContainer) questionContainer.classList.remove("d-none");

    // Cập nhật trạng thái nút submit dựa trên chế độ
    const submitBtn = document.getElementById("submitBtn");
    if (this.isPracticeMode) {
      submitBtn.classList.add("d-none");
    } else {
      submitBtn.disabled = false; // Đảm bảo nút submit không bị disabled trong chế độ thi
    }

    // Cập nhật trạng thái các nút điều hướng
    this.updateNavigationButtons();
  }

  // Bắt đầu làm bài trắc nghiệm (chế độ thi)
  loadQuiz() {
    if (!this.quizData) {
      this.showNotification(
        "Vui lòng tải file JSON hoặc tạo bài mẫu trước!",
        "warning"
      );
      return;
    }

    this.isPracticeMode = false;
    document.getElementById("topicSelect").value = "all";
    this.filterQuestionsByTopic("all");
    this.resetQuiz();

    // Khởi tạo timer cho chế độ thi
    this.initializeTimer();

    this.showQuestion();
    this.updateProgress();
    this.showNotification("Bắt đầu làm bài trắc nghiệm!", "success");
  }

  // Bắt đầu chế độ ôn tập
  startPracticeMode() {
    if (!this.quizData) {
      this.showNotification(
        "Vui lòng tải file JSON hoặc tạo bài mẫu trước để ôn tập!",
        "warning"
      );
      return;
    }

    this.isPracticeMode = true;
    const selectedTopic = document.getElementById("topicSelect").value;
    this.filterQuestionsByTopic(selectedTopic);

    if (this.filteredQuizQuestions.length === 0) {
      this.showNotification(
        `Không có câu hỏi nào cho chủ đề "${selectedTopic}"! Vui lòng chọn chủ đề khác.`,
        "warning"
      );
      return;
    }

    console.log(
      "Bắt đầu chế độ ôn tập với",
      this.filteredQuizQuestions.length,
      "câu hỏi"
    );
    console.log(
      "Câu hỏi gốc:",
      this.filteredQuizQuestions.map((q) => q.id)
    );

    // Xáo trộn câu hỏi và đáp án
    this.shuffleQuestionsAndOptions();

    this.resetQuiz();

    // Khởi tạo timer cho chế độ ôn tập
    this.initializeTimer();

    this.showQuestion();
    this.updateProgress();
    this.showNotification(
      `Bắt đầu chế độ ôn tập (Chủ đề: ${
        selectedTopic === "all" ? "Tất cả" : selectedTopic
      }) - Câu hỏi và đáp án đã được xáo trộn!`,
      "info"
    );
  }

  // Hiển thị câu hỏi hiện tại
  showQuestion() {
    let question;
    let questionOptions;
    let correctAnswer;

    if (this.isPracticeMode && this.shuffledQuestions.length > 0) {
      // Sử dụng câu hỏi đã xáo trộn
      question = this.shuffledQuestions[this.currentQuestionIndex];
      questionOptions = this.shuffledOptions[this.currentQuestionIndex].options;
      correctAnswer =
        this.shuffledOptions[this.currentQuestionIndex].correctAnswer;
    } else {
      // Sử dụng câu hỏi gốc
      question = this.isPracticeMode
        ? this.filteredQuizQuestions[this.currentQuestionIndex]
        : this.quizData.questions[this.currentQuestionIndex];
      questionOptions = question.options;
      correctAnswer = question.correctAnswer;
    }

    if (!question) {
      this.showNotification("Không có câu hỏi để hiển thị!", "warning");
      return;
    }

    const questionText = document.getElementById("questionText");
    const questionNumber = document.getElementById("questionNumber");
    const optionsContainer = document.getElementById("optionsContainer");
    const explanationContainer = document.getElementById(
      "explanationContainer"
    );
    const markButton = document.getElementById("markForReviewBtn");

    questionText.textContent = question.question;
    questionNumber.textContent = `${this.currentQuestionIndex + 1} / ${
      this.isPracticeMode
        ? this.filteredQuizQuestions.length
        : this.quizData.questions.length
    }`;

    // Hiển thị thông tin xáo trộn trong chế độ ôn tập
    if (this.isPracticeMode && this.shuffledQuestions.length > 0) {
      const originalIndex = this.filteredQuizQuestions.findIndex(
        (q) => q.id === question.id
      );
      questionNumber.textContent += ` (Câu gốc: ${originalIndex + 1})`;
    }

    // Tìm index của câu hỏi trong mảng gốc
    const originalQuestionIndex = this.quizData.questions.findIndex(
      (q) => q.id === question.id
    );

    // Xác định index để lưu trữ đáp án
    const answerIndex = this.isPracticeMode
      ? this.currentQuestionIndex
      : originalQuestionIndex;

    // Tạo các lựa chọn
    optionsContainer.innerHTML = "";
    questionOptions.forEach((option, index) => {
      const optionDiv = document.createElement("div");
      optionDiv.className = "option-item";
      optionDiv.innerHTML = `
            <div class="d-flex align-items-center">
                <span class="me-3 fw-bold">${String.fromCharCode(
                  65 + index
                )}.</span>
                <span>${option}</span>
            </div>
        `;

      // Thêm sự kiện click
      optionDiv.addEventListener("click", () => this.selectOption(index));

      // Chỉ hiển thị đáp án đã chọn và feedback nếu câu hỏi này đã được trả lời
      if (this.answeredQuestions.has(answerIndex)) {
        // Hiển thị đáp án đã chọn
        if (index === this.userAnswers[answerIndex]) {
          optionDiv.classList.add("selected");
        }

        // Hiển thị feedback đúng/sai
        if (index === correctAnswer) {
          optionDiv.classList.add("correct");
        } else if (index === this.userAnswers[answerIndex]) {
          optionDiv.classList.add("incorrect");
        }
      } else {
        // Nếu chưa trả lời, chỉ hiển thị đáp án đã chọn (nếu có)
        if (
          this.userAnswers[answerIndex] !== null &&
          index === this.userAnswers[answerIndex]
        ) {
          optionDiv.classList.add("selected");
        }
      }

      optionsContainer.appendChild(optionDiv);
    });

    // Hiển thị giải thích trong chế độ ôn tập
    if (this.isPracticeMode && question.explanation) {
      if (!explanationContainer) {
        const newExplanationContainer = document.createElement("div");
        newExplanationContainer.id = "explanationContainer";
        newExplanationContainer.className =
          "mt-4 p-3 bg-light rounded shadow-sm fade-in";
        newExplanationContainer.innerHTML = `<h6><i class="fas fa-lightbulb me-2"></i>Giải thích:</h6><p>${question.explanation}</p>`;
        document
          .getElementById("questionContainer")
          .appendChild(newExplanationContainer);
      } else {
        explanationContainer.innerHTML = `<h6><i class="fas fa-lightbulb me-2"></i>Giải thích:</h6><p>${question.explanation}</p>`;
        explanationContainer.classList.remove("d-none");
      }
    } else if (explanationContainer) {
      explanationContainer.classList.add("d-none");
    }

    // Update mark for review button state
    if (markButton) {
      if (this.isPracticeMode) {
        markButton.classList.remove("d-none");
        if (this.markedQuestions.has(originalQuestionIndex)) {
          markButton.classList.add("btn-warning");
          markButton.classList.remove("btn-outline-secondary");
          markButton.innerHTML = `<i class="fas fa-bookmark me-2"></i>Đã đánh dấu`;
        } else {
          markButton.classList.remove("btn-warning");
          markButton.classList.add("btn-outline-secondary");
          markButton.innerHTML = `<i class="far fa-bookmark me-2"></i>Đánh dấu xem lại`;
        }
      } else {
        markButton.classList.add("d-none");
      }
    }

    this.updateNavigationButtons();
  }

  // Chọn đáp án
  selectOption(optionIndex) {
    let question;
    let correctAnswer;
    let answerIndex;

    if (this.isPracticeMode && this.shuffledQuestions.length > 0) {
      // Sử dụng câu hỏi đã xáo trộn
      question = this.shuffledQuestions[this.currentQuestionIndex];
      correctAnswer =
        this.shuffledOptions[this.currentQuestionIndex].correctAnswer;
      answerIndex = this.currentQuestionIndex; // Sử dụng index hiện tại trong chế độ ôn tập
    } else {
      // Sử dụng câu hỏi gốc
      question = this.isPracticeMode
        ? this.filteredQuizQuestions[this.currentQuestionIndex]
        : this.quizData.questions[this.currentQuestionIndex];
      correctAnswer = question.correctAnswer;

      if (this.isPracticeMode) {
        answerIndex = this.currentQuestionIndex; // Sử dụng index hiện tại trong chế độ ôn tập
      } else {
        // Tìm index của câu hỏi trong mảng gốc
        const originalQuestionIndex = this.quizData.questions.findIndex(
          (q) => q.id === question.id
        );
        answerIndex = originalQuestionIndex;
      }
    }

    // Lưu đáp án
    this.userAnswers[answerIndex] = optionIndex;

    // Đánh dấu câu hỏi đã được trả lời
    this.answeredQuestions.add(answerIndex);

    // Cập nhật giao diện ngay lập tức
    const options = document.querySelectorAll(".option-item");

    options.forEach((option, index) => {
      option.classList.remove("selected", "correct", "incorrect");

      // Hiển thị đáp án đã chọn
      if (index === optionIndex) {
        option.classList.add("selected");
      }

      // Hiển thị feedback đúng/sai ngay lập tức
      if (index === correctAnswer) {
        option.classList.add("correct");
      } else if (index === optionIndex) {
        option.classList.add("incorrect");
      }
    });

    this.updateNavigationButtons();
  }

  // Cập nhật nút điều hướng
  updateNavigationButtons() {
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    const prevBtn2 = document.getElementById("prevBtn2");
    const nextBtn2 = document.getElementById("nextBtn2");
    const submitBtn = document.getElementById("submitBtn");
    const markForReviewBtn = document.getElementById("markForReviewBtn");
    const reviewMarkedBtn = document.getElementById("reviewMarkedBtn");

    // Nút trước
    const canGoPrev = this.currentQuestionIndex > 0;
    prevBtn.disabled = !canGoPrev;
    prevBtn2.disabled = !canGoPrev;

    // Nút tiếp
    const totalQuestionsForNav = this.isPracticeMode
      ? this.filteredQuizQuestions.length
      : this.quizData.questions.length;
    const canGoNext = this.currentQuestionIndex < totalQuestionsForNav - 1;
    nextBtn.disabled = !canGoNext;
    nextBtn2.disabled = !canGoNext;

    // Nút nộp bài (chỉ trong chế độ thi)
    if (this.isPracticeMode) {
      submitBtn.classList.add("d-none");
      if (markForReviewBtn) markForReviewBtn.classList.remove("d-none");
      if (reviewMarkedBtn) {
        reviewMarkedBtn.classList.remove("d-none");
        reviewMarkedBtn.disabled = this.markedQuestions.size === 0;
      }
      // Hiển thị nút xáo trộn lại trong chế độ ôn tập
      const reshuffleBtn = document.getElementById("reshuffleBtn");
      if (reshuffleBtn) {
        reshuffleBtn.classList.remove("d-none");
      }
      // Hiển thị nút xem thứ tự trong chế độ ôn tập
      const showOrderBtn = document.getElementById("showOrderBtn");
      if (showOrderBtn) {
        showOrderBtn.classList.remove("d-none");
      }
    } else {
      submitBtn.classList.remove("d-none");
      submitBtn.disabled = false; // Đảm bảo nút submit không bị disabled trong chế độ thi
      if (markForReviewBtn) markForReviewBtn.classList.add("d-none");
      if (reviewMarkedBtn) reviewMarkedBtn.classList.add("d-none");
      // Ẩn nút xáo trộn lại trong chế độ thi
      const reshuffleBtn = document.getElementById("reshuffleBtn");
      if (reshuffleBtn) {
        reshuffleBtn.classList.add("d-none");
      }
      // Ẩn nút xem thứ tự trong chế độ thi
      const showOrderBtn = document.getElementById("showOrderBtn");
      if (showOrderBtn) {
        showOrderBtn.classList.add("d-none");
      }
    }
  }

  // Câu hỏi trước
  previousQuestion() {
    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--;
      this.showQuestion();
      this.updateProgress();
    }
  }

  // Câu hỏi tiếp
  nextQuestion() {
    const totalQuestionsForNav = this.isPracticeMode
      ? this.filteredQuizQuestions.length
      : this.quizData.questions.length;
    if (this.currentQuestionIndex < totalQuestionsForNav - 1) {
      this.currentQuestionIndex++;
      this.showQuestion();
      this.updateProgress();
    }
  }

  // Cập nhật thanh tiến độ
  updateProgress() {
    const progressBar = document.getElementById("progressBar");
    const currentQuestion = document.getElementById("currentQuestion");
    const totalQuestions = document.getElementById("totalQuestions");
    const markedCountSpan = document.getElementById("markedCount");

    const total = this.isPracticeMode
      ? this.filteredQuizQuestions.length
      : this.quizData.questions.length;
    const progress = ((this.currentQuestionIndex + 1) / total) * 100;
    progressBar.style.width = `${progress}%`;
    currentQuestion.textContent = this.currentQuestionIndex + 1;
    totalQuestions.textContent = total;

    if (markedCountSpan) {
      markedCountSpan.textContent = this.markedQuestions.size;
    }
  }

  // Nộp bài - chỉ khả dụng trong chế độ thi
  submitQuiz() {
    if (this.isPracticeMode) {
      this.showNotification(
        "Chức năng nộp bài không khả dụng trong chế độ ôn tập.",
        "warning"
      );
      return;
    }

    // Kiểm tra xem có dữ liệu bài trắc nghiệm không
    if (!this.quizData || !this.quizData.questions) {
      this.showNotification(
        "Không có dữ liệu bài trắc nghiệm để nộp!",
        "error"
      );
      return;
    }

    // Kiểm tra xem userAnswers có được khởi tạo không
    if (!this.userAnswers || this.userAnswers.length === 0) {
      this.showNotification("Lỗi: Dữ liệu đáp án chưa được khởi tạo!", "error");
      return;
    }

    const unansweredCount = this.userAnswers.filter(
      (answer) => answer === null
    ).length;

    if (unansweredCount > 0) {
      const confirmSubmit = confirm(
        `Bạn còn ${unansweredCount} câu chưa trả lời. Bạn có chắc chắn muốn nộp bài?`
      );
      if (!confirmSubmit) return;
    }

    // Dừng timer
    this.stopTimer();

    this.isSubmitted = true;
    this.calculateResults();
    this.showResults();

    // Hiển thị thông tin thời gian
    const timeUsed = this.getTimeUsed();
    const timeUsedFormatted = this.formatTime(timeUsed);
    this.showNotification(
      `Đã nộp bài thành công! Thời gian làm bài: ${timeUsedFormatted}`,
      "success"
    );
  }

  // Tính kết quả
  calculateResults() {
    let correctCount = 0;
    let wrongCount = 0;

    // Sử dụng độ dài của userAnswers thay vì quizData.questions.length
    const totalQuestions = this.userAnswers.length;

    if (totalQuestions === 0) {
      this.results = {
        correct: 0,
        wrong: 0,
        total: 0,
        percentage: 0,
      };
      return;
    }

    for (let i = 0; i < totalQuestions; i++) {
      const userAnswer = this.userAnswers[i];

      // Tìm câu hỏi tương ứng
      let question;
      if (this.isPracticeMode && this.shuffledQuestions.length > 0) {
        // Trong chế độ ôn tập với câu hỏi đã xáo trộn
        question = this.shuffledQuestions[i];
        const correctAnswer = this.shuffledOptions[i].correctAnswer;
        if (userAnswer === correctAnswer) {
          correctCount++;
        } else if (userAnswer !== null) {
          wrongCount++;
        }
      } else {
        // Trong chế độ thi hoặc ôn tập thường
        if (this.isPracticeMode) {
          question = this.filteredQuizQuestions[i];
        } else {
          question = this.quizData.questions[i];
        }

        if (userAnswer === question.correctAnswer) {
          correctCount++;
        } else if (userAnswer !== null) {
          wrongCount++;
        }
      }
    }

    this.results = {
      correct: correctCount,
      wrong: wrongCount,
      total: totalQuestions,
      percentage: Math.round((correctCount / totalQuestions) * 100),
    };
  }

  // Hiển thị kết quả
  showResults() {
    // Kiểm tra xem có kết quả để hiển thị không
    if (!this.results) {
      this.showNotification("Không có kết quả để hiển thị!", "error");
      return;
    }

    const resultsContainer = document.getElementById("resultsContainer");
    const scorePercentage = document.getElementById("scorePercentage");
    const correctAnswers = document.getElementById("correctAnswers");
    const wrongAnswers = document.getElementById("wrongAnswers");
    const totalAnswered = document.getElementById("totalAnswered");
    const timeUsed = document.getElementById("timeUsed");

    // Kiểm tra sự tồn tại của các element trước khi sử dụng
    if (scorePercentage)
      scorePercentage.textContent = `${this.results.percentage}%`;
    if (correctAnswers) correctAnswers.textContent = this.results.correct;
    if (wrongAnswers) wrongAnswers.textContent = this.results.wrong;
    if (totalAnswered) totalAnswered.textContent = this.results.total;

    // Hiển thị thời gian làm bài (chỉ khi element tồn tại)
    if (timeUsed) {
      const timeUsedSeconds = this.getTimeUsed();
      timeUsed.textContent = this.formatTime(timeUsedSeconds);
    }

    // Ẩn câu hỏi, hiển thị kết quả
    const questionContainer = document.getElementById("questionContainer");
    if (questionContainer) questionContainer.classList.add("d-none");
    if (resultsContainer) {
      resultsContainer.classList.remove("d-none");
      resultsContainer.classList.add("fade-in");
    }
  }

  // Đánh dấu/Bỏ đánh dấu câu hỏi để xem lại
  toggleMarkForReview() {
    const originalQuestionIndex = this.quizData.questions.indexOf(
      this.filteredQuizQuestions[this.currentQuestionIndex]
    );
    if (this.markedQuestions.has(originalQuestionIndex)) {
      this.markedQuestions.delete(originalQuestionIndex);
      this.showNotification("Đã bỏ đánh dấu câu hỏi này.", "info");
    } else {
      this.markedQuestions.add(originalQuestionIndex);
      this.showNotification("Đã đánh dấu câu hỏi này để xem lại.", "info");
    }
    this.showQuestion(); // Cập nhật trạng thái nút
    this.updateNavigationButtons(); // Cập nhật trạng thái nút xem lại các câu hỏi đã đánh dấu
    this.updateProgress(); // Cập nhật hiển thị số lượng câu hỏi đã đánh dấu
  }

  // Xem lại đáp án (cũng dùng cho chế độ ôn tập khi kết thúc)
  reviewAnswers() {
    if (
      !this.quizData ||
      !this.quizData.questions ||
      this.quizData.questions.length === 0
    ) {
      this.showNotification(
        "Không có dữ liệu bài trắc nghiệm để xem lại!",
        "warning"
      );
      return;
    }
    const reviewContent = document.getElementById("reviewContent");
    let reviewHTML = "";

    // Xác định danh sách câu hỏi để xem lại
    let questionsToReview;
    if (this.isPracticeMode && this.shuffledQuestions.length > 0) {
      // Trong chế độ ôn tập với câu hỏi đã xáo trộn
      questionsToReview = this.shuffledQuestions;
    } else if (this.isPracticeMode) {
      // Trong chế độ ôn tập thường
      questionsToReview = this.filteredQuizQuestions;
    } else {
      // Trong chế độ thi
      questionsToReview = this.quizData.questions;
    }

    questionsToReview.forEach((question, index) => {
      const userAnswer = this.userAnswers[index];
      let correctAnswer;
      let questionOptions;

      // Xác định đáp án đúng và options dựa trên chế độ
      if (this.isPracticeMode && this.shuffledQuestions.length > 0) {
        correctAnswer = this.shuffledOptions[index].correctAnswer;
        questionOptions = this.shuffledOptions[index].options;
      } else {
        correctAnswer = question.correctAnswer;
        questionOptions = question.options;
      }

      const isCorrect = userAnswer === correctAnswer;

      // Tìm index gốc của câu hỏi để hiển thị đánh dấu
      const originalIndex = this.quizData.questions.findIndex(
        (q) => q.id === question.id
      );

      reviewHTML += `
        <div class="review-question">
          <h6>Câu ${index + 1}: ${question.question} ${
        this.markedQuestions.has(originalIndex)
          ? '<span class="badge bg-warning text-dark ms-2"><i class="fas fa-bookmark"></i> Đã đánh dấu</span>'
          : ""
      }</h6>
          <div class="mt-3">
            ${questionOptions
              .map((option, optIndex) => {
                let className = "review-option";
                let indicator = "";

                if (optIndex === correctAnswer) {
                  className += " correct-answer";
                  indicator =
                    ' <i class="fas fa-check text-success"></i> (Đáp án đúng)';
                } else if (optIndex === userAnswer) {
                  className += " user-answer";
                  indicator =
                    ' <i class="fas fa-times text-danger"></i> (Đáp án của bạn)';
                }

                return `<div class="${className}">
                ${String.fromCharCode(65 + optIndex)}. ${option}${indicator}
              </div>`;
              })
              .join("")}
          </div>
          ${
            question.explanation
              ? `<div class="mt-2 p-2 bg-light rounded"><strong>Giải thích:</strong> ${question.explanation}</div>`
              : ""
          }
        </div>
      `;
    });

    reviewContent.innerHTML = reviewHTML;

    // Hiển thị modal
    const modal = new bootstrap.Modal(document.getElementById("reviewModal"));
    modal.show();
  }

  // Làm lại bài
  restartQuiz() {
    if (
      !this.quizData ||
      !this.quizData.questions ||
      this.quizData.questions.length === 0
    ) {
      this.showNotification(
        "Không có dữ liệu bài trắc nghiệm để làm lại!",
        "warning"
      );
      return;
    }
    // Ẩn kết quả trước khi reset
    const resultsContainer = document.getElementById("resultsContainer");
    if (resultsContainer) {
      resultsContainer.classList.add("d-none");
    }

    // Reset bài trắc nghiệm
    this.resetQuiz();

    // Khởi tạo lại timer nếu đang ở chế độ thi
    if (!this.isPracticeMode) {
      this.initializeTimer();
    }

    this.showQuestion();
    this.updateProgress();
    this.updateNavigationButtons();
    this.showNotification("Đã bắt đầu lại bài trắc nghiệm!", "info");
  }

  // Hiển thị thông báo
  showNotification(message, type = "info") {
    const toastContainer = this.createToastContainer();

    const toast = document.createElement("div");
    toast.className =
      `toast align-items-center text-white bg-${type} border-0` +
      (type === "warning" ? " text-dark" : "");
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "assertive");
    toast.setAttribute("aria-atomic", "true");

    toast.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">
          ${message}
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;

    toastContainer.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();

    // Xóa toast sau khi nó ẩn
    toast.addEventListener("hidden.bs.toast", () => {
      toast.remove();
    });
  }

  // Tạo container cho toast nếu chưa có
  createToastContainer() {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container position-fixed bottom-0 end-0 p-3";
      document.body.appendChild(container);
    }
    return container;
  }

  // Chuyển đến câu hỏi đã đánh dấu đầu tiên
  reviewMarkedQuestions() {
    if (this.markedQuestions.size === 0) {
      this.showNotification("Không có câu hỏi nào được đánh dấu.", "info");
      return;
    }

    this.isPracticeMode = true; // Chuyển sang chế độ ôn tập khi xem lại câu hỏi
    this.filteredQuizQuestions = Array.from(this.markedQuestions).map(
      (index) => this.quizData.questions[index]
    );
    this.currentQuestionIndex = 0;
    this.userAnswers = new Array(this.filteredQuizQuestions.length).fill(null);
    this.showQuestion();
    this.updateProgress();
    this.showNotification("Đang xem lại các câu hỏi đã đánh dấu.", "info");
    document.getElementById("submitBtn").classList.add("d-none"); // Ẩn nút nộp bài trong chế độ ôn tập
  }

  // Xáo trộn mảng (Fisher-Yates algorithm)
  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Xáo trộn câu hỏi và đáp án
  shuffleQuestionsAndOptions() {
    console.log("Bắt đầu xáo trộn câu hỏi...");
    console.log(
      "Câu hỏi gốc:",
      this.filteredQuizQuestions.map((q) => q.id)
    );

    // Xáo trộn thứ tự câu hỏi
    this.shuffledQuestions = this.shuffleArray(this.filteredQuizQuestions);
    console.log(
      "Câu hỏi sau khi xáo trộn:",
      this.shuffledQuestions.map((q) => q.id)
    );

    // Xáo trộn đáp án cho từng câu hỏi
    this.shuffledOptions = this.shuffledQuestions.map((question) => {
      const shuffledOptions = this.shuffleArray(question.options);
      const originalCorrectIndex = question.correctAnswer;
      const newCorrectIndex = shuffledOptions.indexOf(
        question.options[originalCorrectIndex]
      );

      console.log(
        `Câu hỏi ${question.id}: Đáp án đúng từ ${originalCorrectIndex} -> ${newCorrectIndex}`
      );

      return {
        options: shuffledOptions,
        correctAnswer: newCorrectIndex,
        originalCorrectAnswer: originalCorrectIndex,
      };
    });

    console.log("Hoàn thành xáo trộn!");
  }

  // Xáo trộn lại các câu hỏi
  reshuffleQuestions() {
    console.log("Bắt đầu xáo trộn lại...");

    // Reset về trạng thái ban đầu
    this.currentQuestionIndex = 0;

    // Xác định độ dài mảng userAnswers dựa trên chế độ
    const questionsLength = this.isPracticeMode
      ? this.filteredQuizQuestions.length
      : this.quizData.questions.length;

    this.userAnswers = new Array(questionsLength).fill(null);
    this.answeredQuestions.clear();

    // Xáo trộn lại câu hỏi và đáp án
    this.shuffleQuestionsAndOptions();

    // Cập nhật giao diện
    this.showQuestion();
    this.updateProgress();
    this.updateNavigationButtons();

    this.showNotification("Đã xáo trộn lại các câu hỏi và đáp án!", "info");
  }

  // Hiển thị thứ tự câu hỏi
  showQuestionOrder() {
    let orderInfo = "Thứ tự câu hỏi hiện tại:\n\n";

    if (this.isPracticeMode && this.shuffledQuestions.length > 0) {
      this.shuffledQuestions.forEach((question, currentIndex) => {
        const originalIndex = this.filteredQuizQuestions.findIndex(
          (q) => q.id === question.id
        );
        orderInfo += `Vị trí ${currentIndex + 1}: Câu hỏi ${
          question.id
        } (Câu gốc: ${originalIndex + 1})\n`;
      });
    } else {
      this.filteredQuizQuestions.forEach((question, index) => {
        orderInfo += `Vị trí ${index + 1}: Câu hỏi ${question.id}\n`;
      });
    }

    // Hiển thị trong modal hoặc alert
    alert(orderInfo);
  }

  // Tải bài trắc nghiệm có sẵn
  loadPresetQuiz() {
    const selectedFile = document.getElementById("presetQuizSelect").value;

    if (!selectedFile) {
      this.showNotification("Vui lòng chọn một bài trắc nghiệm!", "warning");
      return;
    }

    // Hiển thị loading
    this.showNotification("Đang tải bài trắc nghiệm...", "info");

    // Xử lý trường hợp tải tất cả các chương
    if (selectedFile === "all-chapters") {
      this.loadAllChapters();
      return;
    }

    // Tải file JSON từ server
    fetch(selectedFile)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        this.quizData = data;
        this.transformQuizData();
        this.validateQuizData();
        this.showQuizInfo();
        this.populateTopicsDropdown();
        document
          .getElementById("topicSelectionContainer")
          .classList.remove("d-none");

        // Hiển thị thông tin chi tiết
        const questionCount = this.quizData.questions.length;
        const chapter = this.quizData.chapter
          ? `Chương ${this.quizData.chapter}`
          : "";
        const topics = new Set(
          this.quizData.questions.map((q) => q.topic).filter((t) => t)
        );
        const topicInfo = topics.size > 0 ? ` (${topics.size} chủ đề)` : "";

        let successMessage = `✅ Đã tải thành công: ${this.quizData.title}`;
        if (chapter) {
          successMessage += ` - ${chapter}`;
        }
        successMessage += ` - ${questionCount} câu hỏi${topicInfo}`;

        this.showNotification(successMessage, "success");

        // Tự động bắt đầu bài trắc nghiệm sau khi tải thành công
        setTimeout(() => {
          this.loadQuiz();
        }, 1000);
      })
      .catch((error) => {
        console.error("Error loading preset quiz:", error);
        this.showNotification(
          `❌ Lỗi khi tải bài trắc nghiệm: ${error.message}. Vui lòng kiểm tra file JSON.`,
          "error"
        );
      });
  }

  // Tải tất cả các chương
  loadAllChapters() {
    const chapterFiles = [
      "Json/config_1.json",
      "Json/config_2.json",
      "Json/config_3.json",
      "Json/config_4.json",
      "Json/config_5.json",
      "Json/config_6.json",
    ];

    Promise.all(
      chapterFiles.map((file) =>
        fetch(file).then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return response.json();
        })
      )
    )
      .then((chapters) => {
        // Gộp tất cả câu hỏi từ các chương
        const allQuestions = [];
        let questionId = 1;

        chapters.forEach((chapter, index) => {
          chapter.questions.forEach((question) => {
            allQuestions.push({
              ...question,
              id: questionId++,
              topic: `Chương ${chapter.chapter}`,
              originalChapter: chapter.chapter,
            });
          });
        });

        // Tạo quiz data tổng hợp
        this.quizData = {
          title: "Bài trắc nghiệm tổng hợp - Cơ sở dữ liệu",
          description: "Tổng hợp tất cả các chương về Cơ sở dữ liệu",
          timeLimit: 180,
          questions: allQuestions,
        };

        this.transformQuizData();
        this.validateQuizData();
        this.showQuizInfo();
        this.populateTopicsDropdown();
        document
          .getElementById("topicSelectionContainer")
          .classList.remove("d-none");

        this.showNotification(
          `✅ Đã tải thành công: ${this.quizData.title} - ${allQuestions.length} câu hỏi (6 chương)`,
          "success"
        );

        // Tự động bắt đầu bài trắc nghiệm sau khi tải thành công
        setTimeout(() => {
          this.loadQuiz();
        }, 1000);
      })
      .catch((error) => {
        console.error("Error loading all chapters:", error);
        this.showNotification(
          `❌ Lỗi khi tải tất cả các chương: ${error.message}`,
          "error"
        );
      });
  }

  // ========== TIMER METHODS ==========

  // Khởi tạo timer
  initializeTimer() {
    // Tính thời gian dựa trên số câu hỏi (1 phút/câu)
    const questionCount = this.isPracticeMode
      ? this.filteredQuizQuestions.length
      : this.quizData.questions.length;

    this.totalTime = questionCount * 60; // 1 phút = 60 giây
    this.timeRemaining = this.totalTime;
    this.isTimerRunning = true;

    // Hiển thị timer
    document.getElementById("timerContainer").classList.remove("d-none");

    // Bắt đầu đếm ngược
    this.startTimer();

    console.log(
      `Timer initialized: ${questionCount} questions = ${this.totalTime} seconds`
    );
  }

  // Bắt đầu timer
  startTimer() {
    this.timer = setInterval(() => {
      this.timeRemaining--;
      this.updateTimerDisplay();

      // Kiểm tra thời gian còn lại
      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      } else if (this.timeRemaining <= 30) {
        // Cảnh báo khi còn 30 giây
        this.showTimeWarning();
      }
    }, 1000);
  }

  // Dừng timer
  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isTimerRunning = false;
  }

  // Cập nhật hiển thị timer
  updateTimerDisplay() {
    const minutes = Math.floor(this.timeRemaining / 60);
    const seconds = this.timeRemaining % 60;
    const display = `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;

    const timerDisplay = document.getElementById("timerDisplay");
    timerDisplay.textContent = display;

    // Thay đổi màu sắc dựa trên thời gian còn lại
    const timerContainer = document.querySelector(".timer-display");
    timerContainer.classList.remove("warning", "danger");

    if (this.timeRemaining <= 30) {
      timerContainer.classList.add("danger");
    } else if (this.timeRemaining <= 60) {
      timerContainer.classList.add("warning");
    }
  }

  // Xử lý khi hết thời gian
  handleTimeUp() {
    this.stopTimer();
    this.isSubmitted = true;

    // Hiển thị modal thông báo hết thời gian
    this.showTimeUpModal();

    // Tự động nộp bài sau 3 giây
    setTimeout(() => {
      this.submitQuiz();
    }, 3000);
  }

  // Hiển thị cảnh báo thời gian
  showTimeWarning() {
    if (this.timeRemaining === 30) {
      this.showNotification("⚠️ Cảnh báo: Chỉ còn 30 giây!", "warning");
    }
  }

  // Hiển thị modal hết thời gian
  showTimeUpModal() {
    // Tạo modal
    const modal = document.createElement("div");
    modal.className = "timer-modal";
    modal.innerHTML = `
      <div class="timer-modal-content">
        <h3>⏰ Hết thời gian!</h3>
        <p>Thời gian làm bài đã kết thúc. Bài thi sẽ được nộp tự động.</p>
        <div class="timer-display danger">00:00</div>
        <p class="text-muted">Đang chuẩn bị kết quả...</p>
      </div>
    `;

    document.body.appendChild(modal);

    // Xóa modal sau 3 giây
    setTimeout(() => {
      if (modal.parentNode) {
        modal.parentNode.removeChild(modal);
      }
    }, 3000);
  }

  // Reset timer
  resetTimer() {
    this.stopTimer();
    this.timeRemaining = 0;
    this.totalTime = 0;
    this.isTimerRunning = false;
    document.getElementById("timerContainer").classList.add("d-none");
  }

  // Lấy thời gian đã sử dụng
  getTimeUsed() {
    return this.totalTime - this.timeRemaining;
  }

  // Format thời gian
  formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  }

  // Reset file input về trạng thái ban đầu
  resetFileInput() {
    // Reset dropdown preset
    document.getElementById("presetQuizSelect").value = "";

    // Reset file input
    document.getElementById("jsonFile").value = "";

    // Ẩn 2 button, hiển thị lại input file
    const fileInputContainer =
      document.getElementById("jsonFile").parentElement;
    const startButtonsContainer = document.getElementById(
      "startButtonsContainer"
    );
    fileInputContainer.style.display = "block";
    startButtonsContainer.style.display = "none";

    // Ẩn các phần khác
    document.getElementById("topicSelectionContainer").classList.add("d-none");
    document.getElementById("quizInfo").classList.add("d-none");

    // Reset quiz data
    this.quizData = null;
    this.resetQuiz();

    this.showNotification("Đã reset về trạng thái ban đầu!", "info");
  }
}

// Khởi tạo ứng dụng khi DOM đã sẵn sàng
document.addEventListener("DOMContentLoaded", () => {
  new QuizApp();
});
