/**
 * Represents a single assessment criterion within an evaluation.
 * Each criterion captures the question details, selected answer, effort and impact ratings,
 * any additional effort or impact considerations, optional comments, and the computed result.
 */
export interface Criteria {
    questionId: number;
    title: string;
    answer: string;
    effort: string;
    additionalEffort: string;
    impact: string;
    additionalImpact: string;
    additionalComments: string;
    result: string;
}

export const emptyCriteria = {
    title: "",
    questionId: -1,
    answer: "",
    effort: "",
    additionalEffort: "",
    impact: "",
    additionalImpact: "",
    additionalComments: "",
    result: "",
}