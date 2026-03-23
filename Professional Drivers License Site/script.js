document.addEventListener('DOMContentLoaded', () => {
  const siteHeader = document.querySelector('.site-header');
  const pageSections = document.querySelectorAll('.page-section');
  const navLinks = document.querySelectorAll('.nav-link');
  const targetElements = document.querySelectorAll('[data-target]');
  const mobileLinks = document.querySelectorAll('.mobile-link');
  const mobileToggle = document.querySelector('.mobile-menu-toggle');

  const setPage = (page) => {
    pageSections.forEach((section) => {
      section.classList.toggle('active', section.dataset.page === page);
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.page === page);
    });
    siteHeader.classList.remove('mobile-open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', () => setPage(link.dataset.page));
  });

  targetElements.forEach((el) => {
    el.addEventListener('click', () => setPage(el.dataset.target));
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setPage(link.dataset.page));
  });

  mobileToggle?.addEventListener('click', () => {
    siteHeader.classList.toggle('mobile-open');
  });

  setPage('home');

  const questions = [
    {
      question: 'What does a red octagonal sign mean?',
      options: ['Yield', 'Stop', 'No Entry', 'Speed Limit'],
      correctAnswer: 1,
      explanation: 'A red octagonal sign always means STOP. You must come to a complete stop.',
    },
    {
      question: 'When should you use your turn signals?',
      options: ['Only when other vehicles are present', 'At least 100 feet before turning', 'Only on highways', 'When you feel like it'],
      correctAnswer: 1,
      explanation: 'Signal at least 100 feet before turning to give other drivers adequate notice.',
    },
    {
      question: 'What is the meaning of a yellow traffic light?',
      options: ['Speed up to get through', 'Stop if you can do so safely', 'Proceed with caution', 'No meaning'],
      correctAnswer: 1,
      explanation: 'A yellow light means the signal is about to turn red. Stop if you can do so safely.',
    },
    {
      question: 'What should you do at a four-way stop?',
      options: ['The largest vehicle goes first', 'First to arrive goes first', 'Honk to indicate you\'re going', 'Speed through quickly'],
      correctAnswer: 1,
      explanation: 'At a four-way stop, the first vehicle to arrive at the intersection has the right of way.',
    },
    {
      question: 'What is the proper following distance in normal conditions?',
      options: ['1 second', '2 seconds', '3 seconds', '5 seconds'],
      correctAnswer: 2,
      explanation: 'The "three-second rule" is the recommended minimum following distance in normal driving conditions.',
    },
  ];

  let currentQuestion = 0;
  let selectedAnswer = null;
  let answeredQuestions = new Array(questions.length).fill(false);
  let score = 0;
  let showResult = false;
  let testComplete = false;
  let timeRemaining = 1800;
  let timerInterval = null;

  const questionGrid = document.querySelector('[data-question-grid]');
  const questionText = document.querySelector('[data-question-text]');
  const questionLabel = document.querySelector('[data-question-label]');
  const questionOptions = document.querySelector('[data-options]');
  const resultWrapper = document.querySelector('[data-result]');
  const explanationText = document.querySelector('[data-explanation]');
  const answeredDisplay = document.querySelector('[data-answered]');
  const scoreDisplay = document.querySelector('[data-score]');
  const timerDisplay = document.querySelector('[data-timer]');
  const timerHero = document.querySelector('[data-timer-hero]');
  const submitButton = document.querySelector('[data-action="submit"]');
  const nextButton = document.querySelector('[data-action="next"]');
  const resultPanel = document.querySelector('[data-final]');
  const finalTitle = document.querySelector('[data-result-title]');
  const finalCopy = document.querySelector('[data-result-copy]');
  const finalScore = document.querySelector('[data-result-score]');
  const finalIcon = document.querySelector('[data-result-icon]');
  const theoryCard = document.querySelector('.theory-card');

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const updateTimer = () => {
    const value = Math.max(0, timeRemaining);
    if (timerDisplay) timerDisplay.textContent = formatTime(value);
    if (timerHero) timerHero.textContent = formatTime(value);
    if (value === 0) {
      clearInterval(timerInterval);
    }
  };

  const startTimer = () => {
    clearInterval(timerInterval);
    timeRemaining = 1800;
    updateTimer();
    timerInterval = setInterval(() => {
      timeRemaining -= 1;
      if (timeRemaining <= 0) {
        timeRemaining = 0;
        updateTimer();
        clearInterval(timerInterval);
      } else {
        updateTimer();
      }
    }, 1000);
  };

  const renderQuestionGrid = () => {
    if (!questionGrid) return;
    questionGrid.innerHTML = '';
    questions.forEach((_, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = index + 1;
      btn.dataset.index = index;
      btn.addEventListener('click', () => goToQuestion(index));
      questionGrid.appendChild(btn);
    });
  };

  const updateGridButtons = () => {
    if (!questionGrid) return;
    questionGrid.querySelectorAll('button').forEach((btn) => {
      const idx = Number(btn.dataset.index);
      btn.classList.toggle('active', idx === currentQuestion);
      btn.classList.toggle('completed', answeredQuestions[idx]);
    });
  };

  const updateScoreboard = () => {
    answeredDisplay.textContent = answeredQuestions.filter(Boolean).length;
    scoreDisplay.textContent = score;
  };
  const renderQuestion = () => {
    const question = questions[currentQuestion];
    if (!question) return;
    questionLabel.textContent = `Question ${currentQuestion + 1} of ${questions.length}`;
    questionText.textContent = question.question;
    questionOptions.innerHTML = '';
    question.options.forEach((option, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = option;
      btn.dataset.index = index;
      btn.className = 'option-button';
      if (selectedAnswer === index) {
        btn.classList.add('selected');
      }
      if (showResult) {
        if (index === question.correctAnswer) {
          btn.classList.add('correct');
        }
        if (selectedAnswer === index && selectedAnswer !== question.correctAnswer) {
          btn.classList.add('incorrect');
        }
      }
      btn.addEventListener('click', () => selectAnswer(index));
      questionOptions.appendChild(btn);
    });

    if (showResult) {
      resultWrapper.classList.remove('hidden');
      explanationText.textContent = `${selectedAnswer === question.correctAnswer ? '✓ Correct! ' : '✗ Incorrect! '} ${question.explanation}`;
      resultWrapper.classList.toggle('correct', selectedAnswer === question.correctAnswer);
      resultWrapper.classList.toggle('incorrect', selectedAnswer !== question.correctAnswer);
      submitButton.classList.add('hidden');
      nextButton.classList.remove('hidden');
      nextButton.textContent = currentQuestion === questions.length - 1 ? 'View Results' : 'Next Question';
    } else {
      resultWrapper.classList.add('hidden');
      explanationText.textContent = '';
      resultWrapper.classList.remove('correct', 'incorrect');
      submitButton.classList.remove('hidden');
      nextButton.classList.add('hidden');
    }

    updateGridButtons();
  };

  const selectAnswer = (index) => {
    if (showResult) return;
    selectedAnswer = index;
    renderQuestion();
  };

  const handleSubmit = () => {
    if (selectedAnswer === null || showResult) return;
    showResult = true;
    if (!answeredQuestions[currentQuestion]) {
      answeredQuestions[currentQuestion] = true;
      if (selectedAnswer === questions[currentQuestion].correctAnswer) {
        score += 1;
      }
      updateScoreboard();
    }
    renderQuestion();
  };

  const goToQuestion = (index) => {
    currentQuestion = index;
    selectedAnswer = null;
    showResult = false;
    renderQuestion();
  };

  const completeTest = () => {
    testComplete = true;
    clearInterval(timerInterval);
    theoryCard.classList.add('hidden');
    resultPanel.classList.remove('hidden');
    const passingScore = Math.ceil(questions.length * 0.8);
    const passed = score >= passingScore;
    finalTitle.textContent = passed ? 'Test Passed!' : 'Test Not Passed';
    finalCopy.textContent = passed ? "Congratulations! You're ready for the official test." : 'Keep practicing. You will get there!';
    finalScore.textContent = score;
    finalIcon.classList.remove('passed', 'failed');
    finalIcon.classList.add(passed ? 'passed' : 'failed');
  };

  const handleNext = () => {
    if (!showResult) return;
    if (currentQuestion === questions.length - 1) {
      completeTest();
      return;
    }
    currentQuestion += 1;
    selectedAnswer = null;
    showResult = false;
    renderQuestion();
  };

  const resetQuiz = () => {
    currentQuestion = 0;
    selectedAnswer = null;
    answeredQuestions = new Array(questions.length).fill(false);
    score = 0;
    showResult = false;
    testComplete = false;
    resultPanel.classList.add('hidden');
    theoryCard.classList.remove('hidden');
    updateScoreboard();
    startTimer();
    renderQuestion();
  };

  submitButton?.addEventListener('click', handleSubmit);
  nextButton?.addEventListener('click', handleNext);
  resultPanel?.querySelector('[data-action="restart"]')?.addEventListener('click', resetQuiz);

  renderQuestionGrid();
  renderQuestion();
  updateScoreboard();
  startTimer();

  const applicationForm = document.getElementById('application-form');
  const stepPanes = document.querySelectorAll('[data-step]');
  const stepPoints = document.querySelectorAll('[data-step-point]');
  const appBackButton = document.querySelector('[data-action="back"]');
  const appNextButton = document.querySelector('[data-action="next"]');
  const formFields = document.querySelectorAll('#application-form [data-field]');
  const documentButtons = document.querySelectorAll('[data-doc]');

  let currentStep = 1;
  const totalSteps = 5;

  const formData = {
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    email: '',
    phone: '',
    streetAddress: '',
    city: '',
    state: '',
    zipCode: '',
    licenseType: '',
    previousLicense: '',
    identityProof: false,
    addressProof: false,
    photoUpload: false,
  };

  const summaryFields = {
    fullName: document.querySelector('[data-summary="fullName"]'),
    dob: document.querySelector('[data-summary="dob"]'),
    email: document.querySelector('[data-summary="email"]'),
    phone: document.querySelector('[data-summary="phone"]'),
    streetAddress: document.querySelector('[data-summary="streetAddress"]'),
    cityState: document.querySelector('[data-summary="cityState"]'),
    licenseType: document.querySelector('[data-summary="licenseType"]'),
    previousLicense: document.querySelector('[data-summary="previousLicense"]'),
  };

  const updateSummary = () => {
    const name = `${formData.firstName || ''} ${formData.lastName || ''}`.trim();
    summaryFields.fullName.textContent = name || 'Name not provided';
    summaryFields.dob.textContent = formData.dateOfBirth || 'Date of birth not provided';
    summaryFields.email.textContent = formData.email || 'Email not provided';
    summaryFields.phone.textContent = formData.phone || 'Phone not provided';
    summaryFields.streetAddress.textContent = formData.streetAddress || 'Street not provided';
    const cityStateText = formData.city || formData.state || formData.zipCode
      ? `${formData.city || 'City'}, ${formData.state || 'State'} ${formData.zipCode || ''}`.trim()
      : 'City, State, ZIP not provided';
    summaryFields.cityState.textContent = cityStateText;
    summaryFields.licenseType.textContent = formData.licenseType || 'Type not selected';
    summaryFields.previousLicense.textContent = formData.previousLicense || 'Previous license not provided';
  };

  const renderApplicationStep = () => {
    stepPanes.forEach((pane) => {
      pane.classList.toggle('hidden', Number(pane.dataset.step) !== currentStep);
    });
    stepPoints.forEach((point) => {
      const stepNumber = Number(point.dataset.stepPoint);
      point.classList.toggle('active', stepNumber === currentStep);
      point.classList.toggle('completed', stepNumber < currentStep);
    });
    if (appBackButton) {
      appBackButton.style.visibility = currentStep === 1 ? 'hidden' : 'visible';
    }
    if (appNextButton) {
      appNextButton.textContent = currentStep === totalSteps ? 'Submit Application' : 'Continue';
    }
    updateSummary();
    applicationForm?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  formFields.forEach((field) => {
    field.addEventListener('input', (event) => {
      const target = event.target;
      if (target.dataset.field) {
        formData[target.dataset.field] = target.value;
        updateSummary();
      }
    });
  });

  documentButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.doc;
      formData[key] = !formData[key];
      button.textContent = formData[key] ? 'Uploaded' : 'Upload Document';
      button.classList.toggle('uploaded', formData[key]);
    });
  });

  appBackButton?.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep -= 1;
      renderApplicationStep();
    }
  });

  const resetApplication = () => {
    applicationForm?.reset();
    Object.keys(formData).forEach((key) => {
      formData[key] = typeof formData[key] === 'boolean' ? false : '';
    });
    documentButtons.forEach((button) => {
      button.textContent = 'Upload Document';
      button.classList.remove('uploaded');
    });
    updateSummary();
  };

  appNextButton?.addEventListener('click', () => {
    if (currentStep < totalSteps) {
      currentStep += 1;
      renderApplicationStep();
      return;
    }
    alert('Application submitted successfully! You will receive a confirmation email shortly.');
    resetApplication();
    currentStep = 1;
    renderApplicationStep();
  });

  renderApplicationStep();

  const contactForm = document.getElementById('contact-form');
  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    alert('Thank you for your message. We will get back to you within 24 hours.');
    contactForm.reset();
  });
});
