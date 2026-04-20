/**
 * Enum representing the possible answer values for assessment questions.
 * These numeric values are used to calculate scoring or compatibility levels.
 * - NOT_INCOMPATIBLE: Fully compatible (100)
 * - LOW: Minor impact (75)
 * - MEDIUM: Moderate impact (50)
 * - HIGH: Major impact (25)
 * - INCOMPATIBLE: Cannot integrate (0)
 * - NOT_APPLICABLE: Question does not apply (999)
 */
export enum PossibleAnswerValues {
  NOT_INCOMPATIBLE = 100,
  LOW = 75,
  MEDIUM = 50,
  HIGH = 25,
  INCOMPATIBLE = 0,
  NOT_APPLICABLE = 999,
}

/**
 * Usage notes:
 * - The numeric values are used for aggregation and final scoring.
 * - `NOT_APPLICABLE` is intentionally out of range for percentage math.
 * - The text arrays below must align with `ANSWER_SCALE` ordering.
 * - Keep the number of text items in sync with the scale length.
 * - When updating strings, preserve the intent of the severity ladder.
 */
/**
 * Type representing a possible answer for an assessment question.
 * Each answer has:
 * - id: Unique identifier
 * - text: Textual description of the answer
 * - value: Numeric value from PossibleAnswerValues
 * - checked: Boolean flag indicating if this answer is currently selected
 */
export type PossibleAnswer = {
  id: string;
  text: string;
  value: PossibleAnswerValues;
  checked: boolean;
};

/**
 * Scale defining the possible answers in order of severity/compatibility.
 * Used internally by `createPossibleAnswers` to map textual descriptions to numeric values.
 */
const ANSWER_SCALE = [
  { id: "0", value: PossibleAnswerValues.NOT_INCOMPATIBLE },
  { id: "1", value: PossibleAnswerValues.LOW },
  { id: "2", value: PossibleAnswerValues.MEDIUM },
  { id: "3", value: PossibleAnswerValues.HIGH },
  { id: "4", value: PossibleAnswerValues.INCOMPATIBLE },
  { id: "5", value: PossibleAnswerValues.NOT_APPLICABLE },
] as const;

/**
 * Helper function to create an array of PossibleAnswer objects from an array of textual descriptions.
 * - texts: Array of strings representing the answer options
 * - Returns: Array of PossibleAnswer objects with corresponding id, value, text, and default checked=false
 */
const createPossibleAnswers = (texts: string[]): PossibleAnswer[] =>
  ANSWER_SCALE.map((scale, index) => ({
    ...scale,
    text: texts[index],
    checked: false,
  }));

/* -------------------------------------------------------------------------
 * LEGAL QUESTIONS
 * Assess the legal impact or compatibility of the candidate specification
 * with existing regulations, laws, and agreements.
 * ------------------------------------------------------------------------- */
export const firstQuestionLegalPossibleAnswers = createPossibleAnswers([
  "The candidate specification does not introduce any incompatibility within the existing legal frameworks.",
  "The candidate specification can be integrated almost plug-and-play, requiring minimal impact and adjustments on the current legal environment.",
  "The candidate specification can be integrated with some effort, requiring adaptations to ensure alignment with existing regulations.",
  "The candidate specification requires significant integration work, as it introduces substantial changes that could affect compliance with the existing legal environment.",
  "The candidate specification cannot be effectively integrated into the current environment, as it is incompatible with the existing legal frameworks.",
  "Not applicable",
]);

export const secondQuestionLegalPossibleAnswers = createPossibleAnswers([
  "The candidate specification aligns fully with existing laws and regulations governing data, information, and knowledge exchange, enabling seamless integration in the environment.",
  "The candidate specification can be integrated with minimal impact on legal clauses related to data exchange, requiring only minor checks or adjustments to ensure compliance.",
  "The candidate specification may need moderate adaptation to meet specific legal or regulatory conditions, particularly in cross-border or public–private data exchange contexts.",
  "The candidate specification introduces significant challenges in aligning with existing legislation, requiring major revisions or legal clarifications to ensure compliance.",
  "The candidate specification conflicts with established legal frameworks and cannot be implemented without breaching or redefining existing regulations.",
  "Not applicable",
]);

export const thirdQuestionLegalPossibleAnswers = createPossibleAnswers([
  "The candidate specification fully supports existing legal agreements and poses no obstacles to inter-jurisdictional collaboration.",
  "The candidate specification can be integrated with minimal review of current agreements, requiring only small clarifications to maintain alignment.",
  "The candidate specification may require updates or addenda to existing agreements to ensure consistent collaboration across jurisdictions.",
  "The candidate specification may require updates or addenda to existing agreements to ensure consistent collaboration across jurisdictions.",
  "The candidate specification introduces conditions that substantially alter existing collaboration frameworks or demand extensive renegotiation of agreements.",
  "Not applicable",
]);

/* -------------------------------------------------------------------------
 * ORGANISATIONAL QUESTIONS
 * Evaluate impact on organisational processes, collaboration, and governance.
 * ------------------------------------------------------------------------- */
export const firstQuestionOrganisationalPossibleAnswers = createPossibleAnswers([
  "The candidate specification does not cause any issues in accessing or using existing Digital Public Services, supporting the general reuse of existing components and infrastructure.",
  "A minimal adjustments may be required to ensure seamless access or reuse, but the overall impact on reuse is minimal.",
  "Some configuration, interoperability, or access control updates are needed to align the candidate specification for accessing and reusing digital public services or supporting systems.",
  "The candidate specification introduces major operational or technical constraints that affect access or reuse of digital public services",
  "The candidate specification prevents effective access to or use of existing the Digital Public Services and makes reuse of existing components unsuitable.",
  "Not applicable",
]);

export const secondQuestionOrganisationalPossibleAnswers = createPossibleAnswers([
  "The candidate specification fully supports harmonised service delivery and promotes collaboration across administrations.",
  "A minor adjustments may be needed to ensure consistent service delivery or collaboration practices between organisations.",
  "The candidate specification requires some alignment work to harmonise service delivery standards or collaboration protocols.",
  "The candidate specification introduces conflicting service delivery models or collaboration mechanisms that make harmonisation difficult.",
  "The candidate specification obstructs collaboration or standardisation efforts, preventing consistent Digital Public Service delivery across administrations.",
  "Not applicable",
]);

export const thirdQuestionOrganisationalPossibleAnswers = createPossibleAnswers([
  "The candidate specification fully supports organisational interoperability, fostering clear governance, coordination, and collaboration across administrations.",
  "The candidate specification can be integrated with minimal adjustments to existing agreements, requiring only minor clarification of roles or responsibilities.",
  "The candidate specification requires moderate alignment efforts, such as updating coordination frameworks, memoranda of understanding, or decision-making processes between administrations.",
  "The candidate specification introduces major organisational challenges, requiring significant restructuring of governance frameworks or renegotiation of collaboration agreements.",
  "The candidate specification conflicts with existing organisational interoperability frameworks, preventing effective coordination or joint decision-making between administrations.",
  "Not applicable",
]);

/* -------------------------------------------------------------------------
 * SEMANTIC QUESTIONS
 * Assess alignment with existing ontologies, vocabularies, metadata, business rules, and logic.
 * ------------------------------------------------------------------------- */
export const firstQuestionSemanticPossibleAnswers = createPossibleAnswers([
  "The candidate fully complies with existing semantic rules, constraints, and business logic.",
  "Minor adjustments are needed to ensure full consistency with existing semantic rules, constraints, or business logic.",
  "The candidate requires significant adaptation to align with existing semantic rules, constraints, or business logic.",
  "The candidate introduces inconsistencies or conflicts with existing semantic rules, constraints, or business logic, requiring substantial rework.",
  "The candidate contradicts existing semantic rules, constraints, or business logic, making integration unfeasible without major redesign.",
  "Not applicable",
]);

export const secondQuestionSemanticPossibleAnswers = createPossibleAnswers([
  "The candidate specification seamlessly maps to and aligns with existing ontologies, vocabularies, metadata structures or any other semantic asset.",
  "Small adaptations or refinements are needed for complete consistency with existing semantic assets.",
  "Moderate changes are required to harmonise the existing semantic assets to the implementation of the candidate specification.",
  "The candidate specification causes notable mismatches with the current semantic assets.",
  "The candidate specification cannot be reconciled with existing set of semantic assets already implemented (ontologies, vocabularies, or data alignment frameworks).",
  "Not applicable",
]);

export const thirdQuestionSemanticPossibleAnswers = createPossibleAnswers([
  "The candidate specification ensures consistent interpretation of entities and smooth application of business rules and policies.",
  "Minor clarifications or adaptations are needed to maintain consistency in business entity definitions, or rule application.",
  "Moderate alignment work is needed to reconcile differing interpretations or policy constraints.",
  "The candidate specification introduces divergent meanings or inconsistencies in how business entities or policies are understood.",
  "The candidate specification directly confronts with the understanding interpretation of entities and rules conflicts with existing models, preventing coherent implementation.",
  "Not applicable",
]);

/* -------------------------------------------------------------------------
 * TECHNICAL APPLICATION QUESTIONS
 * Evaluate integration, compatibility, and performance of the candidate specification
 * with software services, APIs, authentication, and accessibility.
 * ------------------------------------------------------------------------- */
export const firstQuestionTechnicalApplicationPossibleAnswers = createPossibleAnswers([
  "The candidate specification is fully compatible with existing service discovery mechanisms. All protocols, metadata standards, registration formats, and endpoints align seamlessly, enabling reliable real-time discovery without modifications.",
  "The candidate specification is generally compatible, but minor adjustments may be needed to align with existing metadata formats, endpoint definitions, or performance requirements.",
  "Moderate integration effort is required to align the candidate with existing discovery mechanisms. Some protocols, metadata formats, or registration processes need adaptation, and occasional performance issues may occur.",
  "The candidate specification has significant compatibility issues with existing service discovery frameworks. Multiple protocols or formats conflict, requiring substantial work for registration and synchronization.",
  "The candidate specification is incompatible with existing dynamic service discovery mechanisms. Key protocols, metadata formats, or registration approaches cannot be reconciled, making reliable discovery impossible.",
  "Not applicable",
]);

export const secondQuestionTechnicalApplicationPossibleAnswers = createPossibleAnswers([
  "The candidate specification is fully compatible with all identification, authentication, and access management mechanisms. APIs, message protocols, and user authentication work seamlessly with no adjustments needed.",
  "Minor adjustments are required, such as small API changes or aligning message exchange protocols to work correctly.",
  "Moderate integration effort is needed. Some APIs or authentication mechanisms may conflict, requiring changes to ensure correct access and identification management.",
  "The candidate specification has significant incompatibilities in identification or access management. Integration would require major adjustments to APIs, protocols, or authentication systems.",
  "The candidate specification cannot function with the existing identification or access management framework. Core authentication, API, or protocol incompatibilities prevent secure or reliable access.",
  "Not applicable",
]);

export const thirdQuestionTechnicalApplicationPossibleAnswers = createPossibleAnswers([
  "The candidate specification fully supports accessibility and reuse. Compatible with assistive technologies, multiple languages, and provides fast, reliable performance for all users.",
  "The candidate specification supports accessibility and reuse, but minor improvements are needed, e.g., adding language support, small UI adjustments, or minor performance optimization.",
  "The candidate specification needs moderate effort to ensure accessibility and reuse. Some assistive technologies may not be fully supported, performance could be inconsistent, or additional adaptations may be necessary.",
  "The candidate specification has significant limitations. Many assistive technologies or languages are unsupported, performance issues hinder usability, and reuse may require major redesign.",
  "The candidate specification cannot be used in a way that is accessible or reusable. Fundamental accessibility, language, or performance requirements are not met.",
  "Not applicable",
]);

/* -------------------------------------------------------------------------
 * TECHNICAL INFRASTRUCTURE QUESTIONS
 * Assess compatibility with network, hosting, and hardware infrastructure.
 * ------------------------------------------------------------------------- */
export const firstQuestionTechnicalInfrastructurePossibleAnswers = createPossibleAnswers([
  "The candidate specification integrates seamlessly with the hosting infrastructure's non-functional requirements; network connectivity, protocols, and information sharing work reliably without any adjustments.",
  "The candidate specification mostly meets non-functional requirements, but minor configuration or protocol adjustments may be needed.",
  "The candidate specification requires moderate effort to align with non-functional requirements; some network or protocol issues may affect performance or reliability.",
  "The candidate specification causes significant incompatibilities with hosting infrastructure, requiring major intervention to enable connectivity or information sharing.",
  "The candidate specification cannot operate within the hosting infrastructure; fundamental non-functional requirements are unmet.",
  "Not applicable",
]);

export const secondQuestionTechnicalInfrastructurePossibleAnswers = createPossibleAnswers([
  "The candidate specification integrates seamlessly with existing connectivity protocols and network connections without causing any incompatibilities.",
  "The candidate specification integrates well, but minor adjustments to network settings or protocol configurations may be needed to avoid incompatibilities.",
  "The candidate specification requires moderate effort to integrate without causing incompatibilities; some protocol or connection mismatches may need resolution.",
  "The candidate specification causes significant connectivity or protocol incompatibilities, requiring substantial intervention for integration.",
  "The candidate specification cannot be integrated due to fundamental incompatibilities with existing network protocols or connection requirements.",
  "Not applicable",
]);

export const thirdQuestionTechnicalInfrastructurePossibleAnswers = createPossibleAnswers([
  "The candidate specification is fully compatible with existing remote access and network infrastructure, including remote desktops, VPNs, transmission systems, and switching/routing equipment.",
  "The candidate specification is generally compatible, but minor adjustments to configurations or integration processes may be needed.",
  "The candidate specification requires moderate integration effort; some VPN, transmission, or equipment configurations show partial incompatibilities.",
  "The candidate specification has significant compatibility issues with remote access or network infrastructure, substantially impacting operational capability.",
  "The candidate specification is fundamentally incompatible with existing remote desktops, VPNs, or routing equipment; integration is unfeasible.",
  "Not applicable",
]);

/* -------------------------------------------------------------------------
 * GOVERNANCE QUESTIONS
 * Evaluate alignment with governance policies, decision-making, and organisational rules.
 * ------------------------------------------------------------------------- */
export const firstQuestionGovernancePossibleAnswers = createPossibleAnswers([
  "The candidate specification fully supports existing legal agreements and poses no obstacles to inter-jurisdictional collaboration.",
  "The candidate specification can be integrated with minimal review of current agreements, requiring only small clarifications to maintain alignment.",
  "The candidate specification may require updates or addenda to existing agreements to ensure consistent collaboration across jurisdictions.",
  "The candidate specification may require updates or addenda to existing agreements to ensure consistent collaboration across jurisdictions.",
  "The candidate specification introduces conditions that substantially alter existing collaboration frameworks or demand extensive renegotiation of agreements.",
  "Not applicable",
]);

export const secondQuestionGovernancePossibleAnswers = createPossibleAnswers([
  "The candidate specification fully supports organisational interoperability, fostering clear governance, coordination, and collaboration across administrations.",
  "The candidate specification can be integrated with minimal adjustments to existing agreements, requiring only minor clarification of roles or responsibilities.",
  "The candidate specification requires moderate alignment efforts, such as updating coordination frameworks, memoranda of understanding, or decision-making processes between administrations.",
  "The candidate specification introduces major organisational challenges, requiring significant restructuring of governance frameworks or renegotiation of collaboration agreements.",
  "The candidate specification conflicts with existing organisational interoperability frameworks, preventing effective coordination or joint decision-making between administrations.",
  "Not applicable",
]);

export const thirdQuestionGovernancePossibleAnswers = createPossibleAnswers([
  "The candidate specification ensures consistent interpretation of entities and smooth application of business rules and policies.",
  "Minor clarifications or adaptations are needed to maintain consistency in business entity definitions, or rule application.",
  "Moderate alignment work is needed to reconcile differing interpretations or policy constraints.",
  "The candidate specification introduces divergent meanings or inconsistencies in how business entities or policies are understood.",
  "The candidate specification directly confronts with the understanding interpretation of entities and rules conflicts with existing models, preventing coherent implementation.",
  "Not applicable",
]);

export const fourthQuestionGovernancePossibleAnswers = createPossibleAnswers([
  "The candidate specification fully supports accessibility and reuse. Compatible with assistive technologies, multiple languages, and provides fast, reliable performance for all users.",
  "The candidate specification supports accessibility and reuse, but minor improvements are needed, e.g., adding language support, small UI adjustments, or minor performance optimization.",
  "The candidate specification needs moderate effort is to ensure accessibility and reuse. Some assistive technologies may not be fully supported, performance could be inconsistent, or additional adaptations may be necessary.",
  "The candidate specification has significant limitations. Many assistive technologies or languages are unsupported, performance issues hinder usability, and reuse may require major redesign.",
  "The candidate specification cannot be used in a way that is accessible or reusable. Fundamental accessibility, language, or performance requirements are not met.",
  "Not applicable",
]);

export const fifthQuestionGovernancePossibleAnswers = createPossibleAnswers([
  "The candidate specification is fully compatible with existing remote access and network infrastructure, including remote desktops, VPNs, transmission systems, and switching/routing equipment.",
  "The candidate specification is generally compatible, but minor adjustments to configurations or integration processes may be needed.",
  "The candidate specification requires moderate integration effort; some VPN, transmission, or equipment configurations show partial incompatibilities.",
  "The candidate specification has significant compatibility issues with remote access or network infrastructure, substantially impacting operational capability.",
  "The candidate specification is fundamentally incompatible with existing remote desktops, VPNs, or routing equipment; integration is unfeasible.",
  "Not applicable",
]);

/* -------------------------------------------------------------------------
 * BEHAVIOURAL QUESTIONS
 * Assess adherence to rules, regulations, and operational policies, including
 * data exchange, collaboration, and semantic alignment.
 * ------------------------------------------------------------------------- */
export const firstQuestionBehaviouralPossibleAnswers = createPossibleAnswers([
  "The candidate specification aligns fully with existing laws and regulations governing data, information, and knowledge exchange, enabling seamless integration in the environment.",
  "The candidate specification can be integrated with minimal impact on legal clauses related to data exchange, requiring only minor checks or adjustments to ensure compliance.",
  "The candidate specification may need moderate adaptation to meet specific legal or regulatory conditions, particularly in cross-border or public–private data exchange contexts.",
  "The candidate specification introduces significant challenges in aligning with existing legislation, requiring major revisions or legal clarifications to ensure compliance.",
  "The candidate specification conflicts with established legal frameworks and cannot be implemented without breaching or redefining existing regulations.",
  "Not applicable",
]);

export const secondQuestionBehaviouralPossibleAnswers = createPossibleAnswers([
  "The candidate specification fully supports harmonised service delivery and promotes collaboration across administrations.",
  "A minor adjustments may be needed to ensure consistent service delivery or collaboration practices between organisations.",
  "The candidate specification requires some alignment work to harmonise service delivery standards or collaboration protocols.",
  "The candidate specification introduces conflicting service delivery models or collaboration mechanisms that make harmonisation difficult.",
  "The candidate specification obstructs collaboration or standardisation efforts, preventing consistent Digital Public Service delivery across administrations.",
  "Not applicable",
]);

export const thirdQuestionBehaviouralPossibleAnswers = createPossibleAnswers([
  "The candidate specification seamlessly maps to and aligns with existing ontologies, vocabularies, metadata structures or any other semantic asset.",
  "Small adaptations or refinements are needed for complete consistency with existing semantic assets.",
  "Moderate changes are required to harmonise the existing semantic assets to the implementation of the candidate specification.",
  "The candidate specification causes notable mismatches with the current semantic assets.",
  "The candidate specification cannot be reconciled with existing set of semantic assets already implemented (ontologies, vocabularies, or data alignment frameworks).",
  "Not applicable",
]);

export const fourthQuestionBehaviouralPossibleAnswers = createPossibleAnswers([
  "The candidate specification is fully compatible with all identification, authentication, and access management mechanisms. APIs, message protocols, and user authentication work seamlessly with no adjustments needed.",
  "Minor adjustments are required, such as small API changes or aligning message exchange protocols to work correctly.",
  "Moderate integration effort is needed. Some APIs or authentication mechanisms may conflict, requiring changes to ensure correct access and identification management.",
  "The candidate specification has significant incompatibilities in identification or access management. Integration would require major adjustments to APIs, protocols, or authentication systems.",
  "The candidate specification cannot function with the existing identification or access management framework. Core authentication, API, or protocol incompatibilities prevent secure or reliable access.",
  "Not applicable",
]);

export const fifthQuestionBehaviouralPossibleAnswers = createPossibleAnswers([
  "The candidate specification integrates seamlessly with existing connectivity protocols and network connections without causing any incompatibilities.",
  "The candidate specification integrates well, but minor adjustments to network settings or protocol configurations may be needed to avoid incompatibilities.",
  "The candidate specification requires moderate effort to integrate without causing incompatibilities; some protocol or connection mismatches may need resolution.",
  "The candidate specification causes significant connectivity or protocol incompatibilities, requiring substantial intervention for integration.",
  "The candidate specification cannot be integrated due to fundamental incompatibilities with existing network protocols or connection requirements.",
  "Not applicable",
]);

/* -------------------------------------------------------------------------
 * STRUCTURAL QUESTIONS
 * Assess the impact of the candidate specification on legal, organisational,
 * semantic, technical, and infrastructural structures.
 * ------------------------------------------------------------------------- */
export const firstQuestionStructuralPossibleAnswers = createPossibleAnswers([
  "The candidate specification does not introduce any incompatibility within the existing legal frameworks",
  "The candidate specification can be integrated almost plug-and-play, requiring minimal impact and adjustments on the current legal environment.",
  "The candidate specification can be integrated with some effort, requiring adaptations to ensure alignment with existing regulations.",
  "The candidate specification requires significant integration work, as it introduces substantial changes that could affect compliance with the existing legal environment.",
  "The candidate specification cannot be effectively integrated into the current environment, as it is incompatible with the existing legal frameworks.",
  "Not applicable",
]);

export const secondQuestionStructuralPossibleAnswers = createPossibleAnswers([
  "The candidate specification does not cause any issues in accessing or using existing Digital Public Services, supporting the general reuse of existing components and infrastructure.",
  "A minimal adjustments may be required to ensure seamless access or reuse, but the overall impact on reuse is minimal.",
  "Some configuration, interoperability, or access control updates are needed to align the candidate specification for accessing and reusing digital public services or supporting systems.",
  "The candidate specification introduces major operational or technical constraints that affect access or reuse of digital public services",
  "The candidate specification prevents effective access to or use of existing the Digital Public Services and makes reuse of existing components unsuitable.",
  "Not applicable",
]);

export const thirdQuestionStructuralPossibleAnswers = createPossibleAnswers([
  "The candidate fully complies with existing semantic rules, constraints, and business logic.",
  "Minor adjustments are needed to ensure full consistency with existing semantic rules, constraints, or business logic.",
  "The candidate requires significant adaptation to align with existing semantic rules, constraints, or business logic.",
  "The candidate introduces inconsistencies or conflicts with existing semantic rules, constraints, or business logic, requiring substantial rework.",
  "The candidate contradicts existing semantic rules, constraints, or business logic, making integration unfeasible without major redesign.",
  "Not applicable",
]);

export const fourthQuestionStructuralPossibleAnswers = createPossibleAnswers([
  "The candidate specification is fully compatible with all identification, authentication, and access management mechanisms. APIs, message protocols, and user authentication work seamlessly with no adjustments needed.",
  "Minor adjustments are required, such as small API changes or aligning message exchange protocols to work correctly.",
  "Moderate integration effort is needed. Some APIs or authentication mechanisms may conflict, requiring changes to ensure correct access and identification management.",
  "The candidate specification has significant incompatibilities in identification or access management. Integration would require major adjustments to APIs, protocols, or authentication systems.",
  "The candidate specification cannot function with the existing identification or access management framework. Core authentication, API, or protocol incompatibilities prevent secure or reliable access.",
  "Not applicable",
]);

export const fifthQuestionStructuralPossibleAnswers = createPossibleAnswers([
  "The candidate specification integrates seamlessly with the hosting infrastructure's non-functional requirements; network connectivity, protocols, and information sharing work reliably without any adjustments.",
  "The candidate specification mostly meets non-functional requirements, but minor configuration or protocol adjustments may be needed.",
  "The candidate specification requires moderate effort to align with non-functional requirements; some network or protocol issues may affect performance or reliability.",
  "The candidate specification causes significant incompatibilities with hosting infrastructure, requiring major intervention to enable connectivity or information sharing.",
  "The candidate specification cannot operate within the hosting infrastructure; fundamental non-functional requirements are unmet.",
  "Not applicable",
]);
