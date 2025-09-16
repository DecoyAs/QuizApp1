document.addEventListener('DOMContentLoaded', () => {
    // Get elements from the HTML
    const questionTextEl = document.getElementById('question-text');
    const optionsAreaEl = document.getElementById('options-area');
    const nextBtn = document.getElementById('next-btn');
    const progressTextEl = document.getElementById('progress-text');

    let currentQuestionIndex = 0;
    const userAnswers = {}; // To store user answers { questionId: selectedOption }

    function loadQuestion() {
        // Update the progress text
        progressTextEl.innerText = `Question ${currentQuestionIndex + 1} of ${questions.length}`;

        // Clear previous options
        optionsAreaEl.innerHTML = '';

        const currentQuestion = questions[currentQuestionIndex];
        questionTextEl.innerText = currentQuestion.question_text;

        const options = {
            'A': currentQuestion.option_a,
            'B': currentQuestion.option_b,
            'C': currentQuestion.option_c,
            'D': currentQuestion.option_d
        };

        // Create and display radio buttons for each option
        for (const [key, value] of Object.entries(options)) {
            const label = document.createElement('label');
            label.className = 'option';
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'option';
            radio.value = key;

            label.appendChild(radio);
            label.appendChild(document.createTextNode(` ${value}`));
            optionsAreaEl.appendChild(label);
        }

        // Change button text on the last question
        if (currentQuestionIndex === questions.length - 1) {
            nextBtn.innerText = 'Submit Quiz';
        }
    }

    async function submitQuiz() {
        // Get the topic ID from the URL, e.g., /quiz/1
        const topicId = window.location.pathname.split('/').pop();

        const response = await fetch(`/submit/${topicId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ answers: userAnswers })
        });

        const result = await response.json();

        // Display the final score
        const quizContainer = document.querySelector('.quiz-container');
        quizContainer.innerHTML = `
            <div class="quiz-header">
                <h1>Quiz Complete!</h1>
                <h2>You scored ${result.score} out of ${result.total}</h2>
                <a href="/dashboard" class="btn btn-primary">Back to Dashboard</a>
            </div>
        `;
    }

    nextBtn.addEventListener('click', () => {
        const selectedOption = document.querySelector('input[name="option"]:checked');

        if (!selectedOption) {
            alert('Please select an answer!');
            return;
        }

        // Store the user's answer
        const questionId = questions[currentQuestionIndex].question_id;
        userAnswers[questionId] = selectedOption.value;

        currentQuestionIndex++;
        if (currentQuestionIndex < questions.length) {
            loadQuestion();
        } else {
            submitQuiz();
        }
    });

    // Load the first question when the page opens
    if (questions.length > 0) {
        loadQuestion();
    } else {
        document.querySelector('.quiz-container').innerHTML = '<h1>No questions found for this topic.</h1>';
    }
});