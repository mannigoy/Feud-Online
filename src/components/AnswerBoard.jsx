function AnswerBoard({ answers, revealed, showAll }) {
  return (
    <ol className="answers">
      {answers.map((answer) => {
        const isRevealed = revealed.includes(answer.id);
        const isShown = isRevealed || showAll;
        let className = "answer";
        if (isShown) className += " answer-shown";
        if (isShown && !isRevealed) className += " answer-missed";
        return (
          <li key={answer.id} className={className}>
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
