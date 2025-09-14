import React from "react";

interface Step {
  id: string;
  label: string;
  description?: string; // Optional description for enhanced UI
}

interface ProgressStepsProps {
  steps: Step[];
  currentStepId: string;
}

const ProgressSteps: React.FC<ProgressStepsProps> = ({
  steps,
  currentStepId,
}) => {
  const currentStepIndex = steps.findIndex(
    (step) => step.id === currentStepId
  );

  return (
    <div className="w-full py-8">
      <div className="flex items-center justify-between relative">
        {/* Background connecting line - full width */}
        <div className="absolute top-6 left-0 right-0 h-0.5 flex items-center">
          <div className="flex-1 h-full bg-gray-300 dark:bg-gray-600 mx-6"></div>
        </div>
        
        {/* Progress connecting line */}
        <div className="absolute top-6 left-0 right-0 h-0.5 flex items-center">
          <div 
            className="h-full bg-green-500 dark:bg-green-400 transition-all duration-700 ease-out ml-6"
            style={{
              width: `calc(${Math.max(0, currentStepIndex)} * (100% - 48px) / ${Math.max(1, steps.length - 1)})`
            }}
          ></div>
        </div>

        {steps.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isActive = index === currentStepIndex;
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className="flex flex-col items-center relative z-10 group">
              {/* Enhanced Circle with professional styling */}
              <div
                className={`w-12 h-12 flex items-center justify-center rounded-full border-2 transition-all duration-500 ease-out ${
                  isCompleted
                    ? "bg-green-500 border-green-500 text-white shadow-lg shadow-green-500/25 dark:shadow-green-500/40"
                    : isActive
                    ? "bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/25 dark:shadow-orange-500/40 ring-4 ring-orange-500/20 dark:ring-orange-500/30"
                    : "bg-white dark:bg-gray-800 border-gray-300 text-gray-500 dark:border-gray-600 dark:text-gray-400 shadow-sm hover:shadow-md hover:border-gray-400 dark:hover:border-gray-500"
                }`}
              >
                {isCompleted ? (
                  <svg 
                    className="w-6 h-6 drop-shadow-sm" 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path 
                      fillRule="evenodd" 
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                      clipRule="evenodd" 
                    />
                  </svg>
                ) : (
                  <span className="font-bold text-lg">
                    {index + 1}
                  </span>
                )}
              </div>

              {/* Enhanced Label with professional typography */}
              <div className="mt-4 text-center max-w-32">
                <h3
                  className={`text-sm font-semibold leading-tight transition-all duration-300 ${
                    isCompleted
                      ? "text-green-700 dark:text-green-400"
                      : isActive
                      ? "text-orange-600 dark:text-orange-400"
                      : "text-gray-600 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-gray-200"
                  }`}
                >
                  {step.label}
                </h3>
                
                {/* Status indicator */}
                <div className="mt-1 flex justify-center">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium transition-all duration-300 ${
                      isCompleted
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : isActive
                        ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                        : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500"
                    }`}
                  >
                    {isCompleted ? "Completed" : isActive ? "In Progress" : "Pending"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressSteps;