/**
 * Input Validation Schemas
 * Using Zod for runtime type validation and data integrity
 */
import { z } from 'zod';

// Feedback Type Enum
export const FeedbackTypeEnum = z.enum([
    'bug',
    'feature',
    'improvement',
    'question',
    'other'
]);

// Severity Enum
export const SeverityEnum = z.enum([
    'low',
    'medium',
    'high',
    'critical'
]);

// Main Feedback Schema
export const FeedbackSchema = z.object({
    type: FeedbackTypeEnum,
    severity: SeverityEnum,
    title: z.string()
        .min(5, 'Title must be at least 5 characters')
        .max(200, 'Title must be less than 200 characters')
        .trim(),
    description: z.string()
        .min(10, 'Description must be at least 10 characters')
        .max(5000, 'Description must be less than 5000 characters')
        .trim(),
    steps: z.string().max(2000).optional(),
    expected: z.string().max(1000).optional(),
    actual: z.string().max(1000).optional(),
});

// Screenshot Schema (base64 string with size limit)
export const ScreenshotSchema = z.string()
    .optional()
    .refine(
        (val) => !val || val.length < 5_000_000, // ~5MB limit
        { message: 'Screenshot must be under 5MB' }
    );

// Context Schema (basic validation)
export const ContextSchema = z.object({
    timestamp: z.string(),
    sessionId: z.string(),
    system: z.any().optional(),
    performance: z.any().optional(),
    vscode: z.any().optional(),
    augment: z.any().optional(),
    git: z.any().optional(),
    network: z.any().optional(),
    environment: z.any().optional(),
    health: z.any().optional(),
    processes: z.any().optional(),
});

// Complete Feedback Submission Schema
export const FeedbackSubmissionSchema = z.object({
    feedback: FeedbackSchema,
    context: ContextSchema,
    screenshot: ScreenshotSchema,
});

/**
 * Validate feedback data
 * @param {unknown} data - Data to validate
 * @returns {Object} Validation result with success flag and data/errors
 */
export function validateFeedback(data) {
    try {
        const validated = FeedbackSubmissionSchema.parse(data);
        return {
            success: true,
            data: validated,
            errors: null
        };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return {
                success: false,
                data: null,
                errors: error.errors.map(err => ({
                    path: err.path.join('.'),
                    message: err.message,
                    code: err.code
                }))
            };
        }
        throw error;
    }
}

/**
 * Validate partial feedback (for real-time validation)
 * @param {unknown} data - Partial data to validate
 * @returns {Object} Validation result
 */
export function validatePartialFeedback(data) {
    try {
        const validated = FeedbackSchema.partial().parse(data);
        return {
            success: true,
            data: validated,
            errors: null
        };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return {
                success: false,
                data: null,
                errors: error.errors
            };
        }
        throw error;
    }
}
