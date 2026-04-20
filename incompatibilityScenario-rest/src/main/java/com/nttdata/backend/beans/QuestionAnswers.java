package com.nttdata.backend.beans;

public class QuestionAnswers {

    private String interoperabilityName = "";
    private String justification = "";
    private Answer selectedAnswer = new Answer();

    /**
     * Default constructor.
     */
    public QuestionAnswers() {
    }

    /**
     * Constructor with all question answer data.
     */
    public QuestionAnswers(String interoperabilityName, String justification, Answer selectedAnswer) {
        this.interoperabilityName = interoperabilityName;
        this.justification = justification;
        this.selectedAnswer = selectedAnswer;
    }

    /**
     * Returns the interoperability name.
     */
    public String getInteroperabilityName() {
        return interoperabilityName;
    }

    /**
     * Sets the interoperability name.
     */
    public void setInteroperabilityName(String interoperabilityName) {
        this.interoperabilityName = interoperabilityName;
    }

    /**
     * Returns the justification.
     */
    public String getJustification() {
        return justification;
    }

    /**
     * Sets the justification.
     */
    public void setJustification(String justification) {
        this.justification = justification;
    }

    /**
     * Returns the selected answer.
     */
    public Answer getSelectedAnswer() {
        return selectedAnswer;
    }

    /**
     * Sets the selected answer.
     */
    public void setSelectedAnswer(Answer selectedAnswer) {
        this.selectedAnswer = selectedAnswer;
    }
}
