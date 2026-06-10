const RiskMeter = ({ score, size = 'md' }) => {
  const getColor = () => {
    if (score <= 30) return '#10B981';
    if (score <= 60) return '#F59E0B';
    return '#EF4444';
  };

  const getLabel = () => {
    if (score <= 30) return 'Safe';
    if (score <= 60) return 'Medium';
    return 'High Risk';
  };

  const dimensions = {
    sm: { size: 80, stroke: 8, fontSize: 14 },
    md: { size: 120, stroke: 10, fontSize: 18 },
    lg: { size: 160, stroke: 12, fontSize: 24 }
  };

  const { size: dimension, stroke, fontSize } = dimensions[size];
  const radius = (dimension - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={dimension} height={dimension}>
        <circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={stroke}
        />
        <circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${dimension / 2} ${dimension / 2})`}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute text-center">
        <div className={`font-bold`} style={{ fontSize: `${fontSize}px`, color: getColor() }}>
          {score}%
        </div>
        <div className="text-xs text-gray-500">{getLabel()}</div>
      </div>
    </div>
  );
};

export default RiskMeter;