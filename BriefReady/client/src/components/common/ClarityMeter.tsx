import { CLARITY_THRESHOLD, ClarityScoreResult } from '../../utils/clarityScore';
import { Badge, Card, Icon } from './UI';

export function ClarityMeter({ result }: { result: ClarityScoreResult }) {
  const {
    score,
    isReadyToStart,
    confirmedCount,
    totalPoints,
    answeredCount,
    totalQuestions,
  } = result;

  const barColor = isReadyToStart
    ? 'bg-success'
    : score >= 60
      ? 'bg-warning'
      : 'bg-danger';

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon
            name={isReadyToStart ? 'verified' : 'speed'}
            className={`text-xl ${isReadyToStart ? 'text-success' : 'text-primary'}`}
          />
          <h2 className="font-headline text-base font-bold text-text-main">
            Client Clarity Score
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-headline text-xl font-extrabold tabular-nums text-text-main">
            {score}%
          </span>
          <Badge variant={isReadyToStart ? 'confirmed' : score >= 60 ? 'unclear' : 'missing'}>
            {isReadyToStart
              ? 'Ready to Build'
              : `Below ${CLARITY_THRESHOLD}% Gate`}
          </Badge>
        </div>
      </div>

      <div className="w-full h-2.5 rounded-full bg-surface overflow-hidden border border-outline-subtle">
        <div
          className={`h-full transition-all duration-300 ${barColor}`}
          style={{ width: `${score}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
        <span>
          {confirmedCount}/{totalPoints} requirements confirmed · {answeredCount}/
          {totalQuestions} questions answered
        </span>
        {!isReadyToStart && (
          <span className="text-warning font-medium">
            Reach {CLARITY_THRESHOLD}% clarity to unlock project start
          </span>
        )}
      </div>
    </Card>
  );
}

