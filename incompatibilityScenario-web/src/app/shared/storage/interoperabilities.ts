// Possible answers shared across all interoperability questions
import * as PossibleAnswers from "./answers/PossibleAnswers";

/**
 * Interoperability domain model and seeded data.
 *
 * Design notes:
 * - `Interoperability` objects define a view/dimension and its questions.
 * - `Question` objects capture text, possible answers, and justification.
 * - `createQuestion` and `createInteroperability` normalize data shape.
 *
 * Usage:
 * - UI selection pages render the list of interoperabilities.
 * - Criteria step uses the question list to build the dynamic form.
 * - Answer choices are sourced from `PossibleAnswers`.
 */
// Interoperability dimension model
export interface Interoperability {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  checked: boolean;
  questions: Question[];
}

// Question model used inside an interoperability dimension
export interface Question {
    id: string;
    text: string;
    justification: string;
    selectedAnswer?: PossibleAnswers.PossibleAnswer;
    possibleAnswers: PossibleAnswers.PossibleAnswer[];
}

// Normalized scoring values for interoperability answers
export enum PossibleDimensionsAnswerValues {
  NOT_INCOMPATIBLE = 100,
  LOW = 75,
  MEDIUM = 50,
  HIGH = 25,
  INCOMPATIBLE = 0,
  NOT_APPLICABLE = 999,
}

// Helper to create a question with default values
const createQuestion = (
  id: string,
  text: string,
  possibleAnswers: Question["possibleAnswers"]
): Question => ({
  id,
  text,
  justification: "",
  possibleAnswers,
});

// Helper to create an interoperability dimension with mapped questions
const createInteroperability = (
  id: string,
  name: string,
  shortDescription: string,
  description: string,
  questions: { text: string; answers: Question["possibleAnswers"] }[]
): Interoperability => ({
  id,
  name,
  shortDescription,
  description,
  checked: false,
  questions: questions.map((q, index) => createQuestion(index.toString(), q.text, q.answers)),
});

// Empty Legal Interoperability configuration
export const emptyLegalInteroperability = createInteroperability(
    "0",
    "Legal Interoperability",
    "Legal interoperability ensures digital public services comply with rules and regulations, enabling lawful cross-border information exchange through binding legal acts that guarantee certainty and consistency.",
    "In this section, the legal interoperability view, the assessment will evaluate whether the candidate specification is causing any incompatibility with the legal context of the environment where it is to be integrated. It means relevant legal acts, rules, and regulations that govern cross-border information exchange that are ruling the environment. This includes examining if the specification created any incompatibility with the environment binding requirements to ensure legal certainty, consistency, and mutual recognition across jurisdictions, thereby enabling lawful and trustworthy digital public service delivery.",
    [
        { text: "To what extent does the candidate specification creates any issues with the existing legal framework that provides the basis for implementing a Digital Public Service?", answers: PossibleAnswers.firstQuestionLegalPossibleAnswers },
        { text: "To what extent does the candidate specification cause or create any issues with legal clauses governing the exchange of data, information, and knowledge between public and private organisations at the national or cross-border level, that could affect how a Digital Public Service is implemented or delivered?", answers: PossibleAnswers.secondQuestionLegalPossibleAnswers },
        { text: "To what extent does the candidate specification, aligns with the  existing legal interoperability agreements that support collaboration across different jurisdictions, or that may affect the creation of new agreements needed to implement a Digital Public Service?", answers: PossibleAnswers.thirdQuestionLegalPossibleAnswers },
    ]
);

// Empty Organisational Interoperability configuration
export const emptyOrganisationalInteroperability = createInteroperability(
    "1",
    "Organisational Interoperability",
    "Organisational interoperability aligns business processes, information exchange, and service delivery across public administrations to achieve commonly agreed goals through accessible, user-focused services.​",
    "In this section, the organisational interoperability view, the assessment will evaluate whether the candidate specifications is causing any incompatibility regarding the alignment of business processes, information exchange mechanisms, and service delivery models across public administrations. This includes examining the specifications' compatibility with documented processes, digital business capabilities, information management approaches, service delivery frameworks, governance structures, and interoperability agreements necessary to achieve commonly agreed goals.",
    [
        { text: "To what extent does the candidate specification affect access to or use of existing Digital Public Services, or limit the reuse of existing components when implementing a Digital Public Service?", answers: PossibleAnswers.firstQuestionOrganisationalPossibleAnswers },
        { text: "To what extent does the candidate specification integrate with existing Digital Public Service delivery models and inter-administration collaboration frameworks without causing incompatibilities?", answers: PossibleAnswers.secondQuestionOrganisationalPossibleAnswers },
        { text: "To what extent does the candidate specification create barriers to organisational interoperability for Digital Public Services, particularly concerning governance frameworks, security management, and stakeholder collaboration in the implementation of a Digital Public Service?", answers: PossibleAnswers.thirdQuestionOrganisationalPossibleAnswers },
    ]
);

// Empty Semantic Interoperability configuration
export const emptySemanticInteroperability = createInteroperability(
    "2",
    "Semantic Interoperability",
    "Semantic interoperability ensures systems exchange data while preserving both format and meaning through shared data models, standardised vocabularies, and metadata frameworks for consistent understanding.​",
    "In this section, the semantic interoperability view, the assessment will evaluate whether the candidate specifications enable systems to exchange data while preserving both format and meaning, or if it is causing any possible incompatibility. This includes examining possible incompatibilities in the use of shared data models, standardised vocabularies, and metadata frameworks to ensure that information sent is accurately understood by receiving systems without loss of semantic integrity.​",
    [
        { text: "To what extent does the candidate specification align with existing semantic rules, constraints, and business logic supporting the implementation of Digital Public Services?", answers: PossibleAnswers.firstQuestionSemanticPossibleAnswers },
        { text: "To what extent does the candidate specification ensure consistency and alignment when mapping ontologies, entities, metadata, controlled vocabularies, or distributed ledgers without creating incompatibilities in the implementation of Digital Public Services?", answers: PossibleAnswers.secondQuestionSemanticPossibleAnswers },
        { text: "To what extent does the candidate specification comply with existing semantic interoperability agreements, ensuring consistent interpretation of entities, attributes, and data structures for the implementation of Digital Public Service?", answers: PossibleAnswers.thirdQuestionSemanticPossibleAnswers },
    ]
);

// Empty Technical Application Interoperability configuration
export const emptyTechnicalApplicationInteroperability = createInteroperability(
    "3",
    "Technical-Application Interoperability",
    "Technical interoperability at the application level ensures software systems exchange and process data effectively through standardized data formats, APIs, and integration patterns for seamless communication.​",
    "In this section, the technical application, the assessment will evaluate whether the candidate specification enables effective data exchange and processing between software systems and applications or if it is causing any possible incompatibility. This includes examining possible incompatibilities in facilitating seamless communication and collaboration between applications.​",
    [
        { text: "To what extent is the candidate specification compatible with existing service discovery mechanisms for Digital Public Services, including protocols, metadata standards, registration formats, and real-time performance requirements?", answers: PossibleAnswers.firstQuestionTechnicalApplicationPossibleAnswers },
        { text: "To what extent does the candidate specification ensure compatible identification and access management for resources, data, and operations, including API, protocol, and authentication mechanisms?", answers: PossibleAnswers.secondQuestionTechnicalApplicationPossibleAnswers },
        { text: "To what extent is the candidate specification compatible with existing assistive technology frameworks, multi-language support systems, and performance requirements?", answers: PossibleAnswers.thirdQuestionTechnicalApplicationPossibleAnswers },
    ]
);

// Empty Technical Infrastructure Interoperability configuration
export const emptyTechnicalInfrastructureInteroperability = createInteroperability(
    "4",
    "Technical-Infrastructure Interoperability",
    "Technical interoperability at the infrastructure level ensures networks, devices, and systems connect reliably through foundational technologies like network protocols and connectivity standards.​",
    "In this section, referencing the technical Infrastructure view, the assessment will evaluate whether the candidate specifications ensure reliable connectivity and communication between networks, devices, and system components or if any incompatibility is included. This includes examining incompatibilities with foundational technologies such as network protocols and connectivity standards that enable data flow between systems.​",
    [
        { text: "To what extent does the candidate specification integrate with the hosting infrastructure without causing incompatibilities in network connectivity, protocol support, or information sharing?", answers: PossibleAnswers.firstQuestionTechnicalInfrastructurePossibleAnswers },
        { text: "To what extent does the candidate specification integrate with existing connectivity protocols and network connections without causing incompatibilities in the environment?", answers: PossibleAnswers.secondQuestionTechnicalApplicationPossibleAnswers },
        { text: "To what extent is the candidate specification compatible with existing remote access and network infrastructure, including VPNs, remote desktops, transmission systems, and switching/routing equipment?", answers: PossibleAnswers.thirdQuestionTechnicalApplicationPossibleAnswers },
    ]
);

// Structural interoperability dimension
export const emptyStructuralDimension = createInteroperability(
  "0",
  "Structural Interoperability Dimension",
  "Structural interoperability focuses on reusing and sharing components through interoperability by design, enabling systems to be built with compatible and modular elements.​",
  "",
  [
    { text: "To what extent does the candidate specification creates any issues with the existing legal framework that provides the basis for implementing a Digital Public Service?", answers: PossibleAnswers.firstQuestionStructuralPossibleAnswers },
    { text: "To what extent does the candidate specification affect access to or use of existing Digital Public Services, or limit the reuse of existing components when implementing a Digital Public Service?", answers: PossibleAnswers.secondQuestionStructuralPossibleAnswers },
    { text: "To what extent does the candidate specification align with existing semantic rules, constraints, and business logic supporting the implementation of Digital Public Services?", answers: PossibleAnswers.thirdQuestionStructuralPossibleAnswers },
    { text: "To what extent is the candidate specification compatible with existing service discovery mechanisms for Digital Public Services, including protocols, metadata standards, registration formats, and real-time performance requirements?", answers: PossibleAnswers.fourthQuestionStructuralPossibleAnswers },
    { text: "To what extent does the candidate specification integrate with the hosting infrastructure without causing incompatibilities in network connectivity, protocol support, or information sharing?", answers: PossibleAnswers.fifthQuestionStructuralPossibleAnswers },
  ]
);

// Behavioural interoperability dimension
export const emptyBehavieouralDimension = createInteroperability(
  "1",
  "Behavieoural Interoperability Dimension",
  "Behavioural interoperability enables systems to exchange data, information, and knowledge with their environment in a meaningful and consistent way.​​",
  "",
  [
    { text: "To what extent does the candidate specification cause or create any issues with legal clauses governing the exchange of data, information, and knowledge between public and private organisations at the national or cross-border level, that could affect how a Digital Public Service is implemented or delivered?", answers: PossibleAnswers.firstQuestionBehaviouralPossibleAnswers },
    { text: "To what extent does the candidate specification integrate with existing Digital Public Service delivery models and inter-administration collaboration frameworks without causing incompatibilities?", answers: PossibleAnswers.secondQuestionBehaviouralPossibleAnswers },
    { text: "To what extent does the candidate specification ensure consistency and alignment when mapping ontologies, entities, metadata, controlled vocabularies, or distributed ledgers without creating incompatibilities in the implementation of Digital Public Services?", answers: PossibleAnswers.thirdQuestionBehaviouralPossibleAnswers },
    { text: "To what extent does the candidate specification ensure compatible identification and access management for resources, data, and operations, including API, protocol, and authentication mechanisms?", answers: PossibleAnswers.fourthQuestionBehaviouralPossibleAnswers },
    { text: "To what extent does the candidate specification integrate with existing connectivity protocols and network connections without causing incompatibilities in the environment?", answers: PossibleAnswers.fifthQuestionBehaviouralPossibleAnswers },
  ]
);

// Governance interoperability dimension
export const emptyGovernanceDimension = createInteroperability(
  "2",
  "Governance Interoperability Dimension",
  "Behavioural interoperability enables systems to exchange data, information, and knowledge with their environment in a meaningful and consistent way.​​",
  "",
  [
    { text: "To what extent does the candidate specification, aligns with the existing legal interoperability agreements that support collaboration across different jurisdictions, or that may affect the creation of new agreements needed to implement a Digital Public Service?", answers: PossibleAnswers.firstQuestionGovernancePossibleAnswers },
    { text: "To what extent does the candidate specification create barriers to organisational interoperability for Digital Public Services, particularly concerning governance frameworks, security management, and stakeholder collaboration in the implementation of a Digital Public Service?", answers: PossibleAnswers.secondQuestionGovernancePossibleAnswers },
    { text: "To what extent does the candidate specification ensure consistency and alignment when mapping ontologies, entities, metadata, controlled vocabularies, or distributed ledgers without creating incompatibilities in the implementation of Digital Public Services?", answers: PossibleAnswers.thirdQuestionGovernancePossibleAnswers },
    { text: "To what extent is the candidate specification compatible with existing assistive technology frameworks, multi-language support systems, and performance requirements?", answers: PossibleAnswers.fourthQuestionGovernancePossibleAnswers },
    { text: "To what extent is the candidate specification compatible with existing remote access and network infrastructure, including VPNs, remote desktops, transmission systems, and switching/routing equipment?", answers: PossibleAnswers.fifthQuestionGovernancePossibleAnswers },
  ]
);
