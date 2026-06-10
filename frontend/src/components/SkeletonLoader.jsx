const SkeletonLoader = ({ type = 'card', count = 3 }) => {
  const skeletons = {
    card: (
      <div className="bg-white rounded-lg shadow p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
        <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
      </div>
    ),
    table: (
      <div className="animate-pulse">
        <div className="h-10 bg-gray-200 rounded mb-2"></div>
        <div className="h-10 bg-gray-200 rounded mb-2"></div>
        <div className="h-10 bg-gray-200 rounded"></div>
      </div>
    )
  };

  return (
    <div className="space-y-3">
      {Array(count).fill().map((_, i) => (
        <div key={i}>{skeletons[type] || skeletons.card}</div>
      ))}
    </div>
  );
};

export default SkeletonLoader;