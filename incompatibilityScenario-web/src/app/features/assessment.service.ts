import { Assessment, emptyAssessment } from "./assessment";
import { Injectable } from "@angular/core";
import { Result } from "./editor/result";
import { Criteria } from "./editor/criteria";
import { Interoperability } from "@shared/storage/interoperabilities";

/**
 * Assessment state holder.
 *
 * Notes:
 * - `currentAssessment` represents the active in-progress evaluation.
 * - `secondAssessment` is used only for comparison flows.
 * - Session storage is the persistence mechanism for both objects.
 * - Setters avoid extra logic to keep this service predictable.
 */
@Injectable({ providedIn: "root" })
export class AssessmentService {
    // Primary assessment instance used throughout the editor flow.
    private currentAssessment: Assessment = emptyAssessment;
    // Secondary assessment used only when comparing results.
    private secondAssessment: Assessment = emptyAssessment;

     // Returns the current assessment
    get() {
        return this.currentAssessment;
    }

    // Sets the current assessment
    set(assessment: Assessment) {
        this.currentAssessment = assessment;
    }

    // Returns whether the assessment is manual
    getManual() {
        return this.currentAssessment.manual;
    }

    // Sets the manual flag of the assessment
    setManual(bool: boolean) {
        this.currentAssessment.manual = bool;
    }

    // Returns the number of active dimensions
    getDimensionsLengthFromCurrentAssessment() {
        return this.currentAssessment.dimensions.length;
    }

    // Returns the number of active views
    getViewsLengthFromCurrentAssessment() {
        return this.currentAssessment.views.length;
    }

    // Returns the new specification value
    getNewSpecification() {
        return this.currentAssessment.newSpecification;
    }

    // Returns active interoperability views
    getActiveInteroperabilities() {
        return this.currentAssessment.views;
    }

    // Returns active dimensions
    getActiveDimensions() {
        return this.currentAssessment.dimensions;
    }

    // Returns the RIE name
    getRieName() {
        return this.currentAssessment.rieName;
    }

    // Returns the assessment description
    getDescription() {
        return this.currentAssessment.assessmentDescription;
    }

    // Returns the global result
    getGlobalResult() {
        return this.currentAssessment.globalResult;
    }

    // Returns the criteria list
    getCriteriaList() {
        return this.currentAssessment.criteriaList;
    }

    // Returns the RIE description
    getRieDescription() {
        return this.currentAssessment.rieDescription;
    }

    // Returns existing RIE specifications
    getRieSpecifications() {
        return this.currentAssessment.rieSpecifications;
    }

    // Returns candidate SBBs
    getCandidateSbbs() {
        return this.currentAssessment.candidateSbbs;
    }

    // Returns candidate specifications
    getCandidateSpecifications() {
        return this.currentAssessment.candidateSpecifications;
    }

    // Returns RIE SBBs
    getRieSbbs() {
        return this.currentAssessment.rieSbbs;
    }

    // Checks if any views are active
    getIsViews() {
        return this.currentAssessment.views.length > 0;
    }

    // Resets the current assessment to default
    reset() {
        this.currentAssessment = emptyAssessment;
    }

    // Returns the result list
    getResultList() {
        return this.currentAssessment.resultList;
    }

    // Returns a result by interoperability category
    getResultByCategory(category: string) {
        return this.currentAssessment.resultList.find(
            (result) => result.interoperabilityName === category
        );
    }

    // Updates a result by category and saves it
    setResultByCategory(result: Result) {
        for (let assessmentResult of this.currentAssessment.resultList) {
            if (result.interoperabilityName === assessmentResult.interoperabilityName) {
                assessmentResult.resultString = result.resultString;
                assessmentResult.resultValue = result.resultValue;
                this.saveInLocalStorage();
            }
        }
    }

    // Sets the criteria list
    setCriteriaList(list: Criteria[]) {
        this.currentAssessment.criteriaList = list;
    }

    // Sets the result list
    setResultList(list: Result[]) {
        this.currentAssessment.resultList = list;
    }

    // Sets the result list for the second assessment
    setSecondAssessmentResultList(list: Result[]) {
        this.secondAssessment.resultList = list;
    }

    // Sets the global result
    setGlobalResult(result: string) {
        this.currentAssessment.globalResult = result;
    }

    // Sets the global result for the second assessment
    setSecondAssessmentGlobalResult(result: string) {
        this.secondAssessment.globalResult = result;
    }

    // Sets the new specification value
    setNewSpecification(newSpec: string) {
        this.currentAssessment.newSpecification = newSpec;
    }

    // Sets the assessment description
    setAssessmentDescription(description: string) {
        this.currentAssessment.assessmentDescription = description;
    }

    // Sets the RIE name
    setRieName(rieName: string) {
        this.currentAssessment.rieName = rieName;
    }

    // Sets active interoperability views
    setInteroperabilities(views: Interoperability[]) {
        this.currentAssessment.views = views;
    }

    // Sets existing specifications
    setExistingSpecifications(exisitingSpecs: string[]) {
        this.currentAssessment.rieSpecifications = exisitingSpecs;
    }

    // Sets RIE SBBs
    setSbbs(sbbs: string[]) {
        this.currentAssessment.rieSbbs = sbbs;
    }

    // Sets active dimensions
    setDimensions(dimensions: Interoperability[]) {
        this.currentAssessment.dimensions = dimensions;
    }

    // Sets the assessment name
    setName(name: string) {
        this.currentAssessment.name = name;
    }

    // Sets the organisation name
    setOrganization(organisation: string) {
        this.currentAssessment.organisation = organisation;
    }

    // Sets the contact email
    setEmail(email: string) {
        this.currentAssessment.email = email;
    }

    // Sets the RIE description
    setRieDescription(rieDescription: string) {
        this.currentAssessment.rieDescription = rieDescription;
    }

    // Persists the current assessment to session storage for page reloads.
    saveInLocalStorage() {
        sessionStorage.setItem("assessment", JSON.stringify(this.currentAssessment));
    }

    // Loads the assessment from session storage if the in-memory one is empty.
    getFromLocalStorage() {
        if (!this.get().rieName && sessionStorage.getItem("assessment")) {
            this.currentAssessment = JSON.parse(sessionStorage.getItem("assessment"));
        }
        return this.currentAssessment;
    }

    // Clears the persisted assessment state.
    removeFromLocalStorage() {
        sessionStorage.removeItem("assessment");
    }

    // Returns the second assessment
    getSecondAssessment() {
        return this.secondAssessment;
    }

    // Sets the second assessment
    setSecondAssessment(assessment2: Assessment) {
        this.secondAssessment = assessment2;
    }

    // Resets the second assessment
    resetSecondAssessment() {
        this.secondAssessment = emptyAssessment;
    }

    // Returns the number of dimensions in the second assessment
    getDimensionsLengthFromSecondAssessment() {
        return this.secondAssessment.dimensions.length;
    }

    // Returns the new specification of the second assessment
    getSecondAssessmentNewSpecification() {
        return this.secondAssessment.newSpecification;
    }

    // Returns the number of views in the second assessment
    getViewsLengthFromSecondAssessment() {
        return this.secondAssessment.views.length;
    }

    // Returns the result list of the second assessment
    getResultListFromSecondAssessment() {
        return this.secondAssessment.resultList;
    }

    // Returns a result by category from the second assessment
    getResultByCategoryFromSecondAssessment(category: string) {
        return this.secondAssessment.resultList.find(
            (result) => result.interoperabilityName === category
        );
    }

    // Updates a result by category in the second assessment
    setResultByCategoryInSecondAssessment(result: Result) {
        for (let assessmentResult of this.secondAssessment.resultList) {
            if (result.interoperabilityName === assessmentResult.interoperabilityName) {
                assessmentResult.resultString = result.resultString;
                assessmentResult.resultValue = result.resultValue;
            }
        }
    }

    // Persists the comparison assessment to session storage.
    saveSecondAssessmentInLocalStorage() {
        sessionStorage.setItem("assessment2", JSON.stringify(this.secondAssessment));
    }

    // Loads the comparison assessment from session storage.
    getSecondAssessmentFromLocalStorage() {
        const storedAssessment2 = sessionStorage.getItem("assessment2");

        if (storedAssessment2) {
            this.secondAssessment = JSON.parse(storedAssessment2);
            return this.secondAssessment;
        }

        return null;
    }

    // Clears the persisted comparison assessment.
    removeSecondAssessmentFromLocalStorage() {
        sessionStorage.removeItem("assessment2");
    }
}
