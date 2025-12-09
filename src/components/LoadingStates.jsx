import { useState, useEffect } from 'react';

/**
 * Skeleton Loader Component
 * Provides visual feedback while content is loading
 */
export default function SkeletonLoader({ type = 'card', count = 1, height = '100px' }) {
    return (
        <div className="skeleton-container">
            {Array.from({ length: count }).map((_, idx) => (
                <div key={idx} className={`skeleton skeleton-${type}`} style={{ height }}>
                    <div className="skeleton-shimmer"></div>
                </div>
            ))}

            <style>{`
        .skeleton-container {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .skeleton {
          position: relative;
          background: var(--bg-elevated);
          border-radius: var(--radius-lg);
          overflow: hidden;
          border: 1px solid var(--border-primary);
        }

        .skeleton-card {
          min-height: 120px;
        }

        .skeleton-text {
          height: 20px;
          border-radius: var(--radius-sm);
        }

        .skeleton-shimmer {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(93, 228, 199, 0.1) 50%,
            transparent 100%
          );
          animation: shimmer 2s infinite;
        }

        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        .skeleton-pulse {
          animation: pulse 1.5s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
        </div>
    );
}

/**
 * Progressive Loader with Steps
 * Shows current loading step with progress
 */
export function ProgressiveLoader({ steps, currentStep, progress = 0 }) {
    return (
        <div className="progressive-loader">
            <div className="loader-header">
                <div className="loader-icon">
                    <div className="spinner"></div>
                </div>
                <div className="loader-content">
                    <h3>Loading System Context...</h3>
                    <p className="current-step">{steps[currentStep]}</p>
                </div>
            </div>

            <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>

            <div className="steps-list">
                {steps.map((step, idx) => (
                    <div
                        key={idx}
                        className={`step-item ${idx < currentStep ? 'completed' : ''} ${idx === currentStep ? 'active' : ''}`}
                    >
                        <div className="step-indicator">
                            {idx < currentStep ? '✓' : idx === currentStep ? '⏳' : '○'}
                        </div>
                        <span className="step-text">{step}</span>
                    </div>
                ))}
            </div>

            <style>{`
        .progressive-loader {
          padding: var(--space-8);
          background: var(--bg-elevated);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-primary);
        }

        .loader-header {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }

        .loader-icon {
          flex-shrink: 0;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--border-primary);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .loader-content h3 {
          font-size: var(--text-xl);
          font-weight: var(--weight-bold);
          margin: 0 0 var(--space-2);
        }

        .current-step {
          color: var(--text-secondary);
          font-size: var(--text-sm);
          margin: 0;
        }

        .progress-bar {
          height: 8px;
          background: var(--bg-secondary);
          border-radius: var(--radius-full);
          overflow: hidden;
          margin-bottom: var(--space-6);
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--primary), var(--primary-hover));
          border-radius: var(--radius-full);
          transition: width 0.3s ease;
        }

        .steps-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .step-item {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-2);
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
        }

        .step-item.active {
          background: rgba(93, 228, 199, 0.1);
        }

        .step-item.completed {
          opacity: 0.6;
        }

        .step-indicator {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--bg-secondary);
          font-size: var(--text-sm);
          flex-shrink: 0;
        }

        .step-item.completed .step-indicator {
          background: var(--success);
          color: white;
        }

        .step-item.active .step-indicator {
          background: var(--primary);
          color: var(--bg-primary);
          animation: pulse 1.5s ease-in-out infinite;
        }

        .step-text {
          font-size: var(--text-sm);
          color: var(--text-primary);
        }

        .step-item.completed .step-text {
          color: var(--text-secondary);
        }
      `}</style>
        </div>
    );
}
