function AnswerBoard({ answers, revealed }) {
  return (
    <ol className="answers">
      {answers.map((answer) => {
        const isShown = revealed.includes(answer.id);
        return (
          <li key={answer.id} className={isShown ? "answer answer-shown" : "answer"}>
            {isShown ? (
              <>
                <span className="answer-text">{answer.text}</span>
                <span className="answer-points">{answer.points}</span>
              </>
            ) : (
              <span className="answer-rank">{answer.rank}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default AnswerBoard;
