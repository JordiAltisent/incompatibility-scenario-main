package com.nttdata.backend.beans;

public class Criteria {
	
	private String title;
	private Integer questionId;
	private String answer;
	private String effort;
	private String additionalEffort;
	private String impact;
	private String additionalImpact;
	private String additionalComments;
	private String result;
	
	/**
	 * Default constructor.
	 */
	public Criteria() {
		super();
	}

	/**
	 * Constructor with all criteria data.
	 */
	public Criteria(String title, Integer questionId, String answer, String effort, String additionalEffort,
			String impact, String additionalImpact, String additionalComments, String result) {
		super();
		this.title = title;
		this.questionId = questionId;
		this.answer = answer;
		this.effort = effort;
		this.additionalEffort = additionalEffort;
		this.impact = impact;
		this.additionalImpact = additionalImpact;
		this.additionalComments = additionalComments;
		this.result = result;
	}

	/**
	 * Returns the criteria title.
	 */
	public String getTitle() {
		return title;
	}

	/**
	 * Sets the criteria title.
	 */
	public void setTitle(String title) {
		this.title = title;
	}

	/**
	 * Returns the question ID.
	 */
	public Integer getQuestionId() {
		return questionId;
	}

	/**
	 * Sets the question ID.
	 */
	public void setQuestionId(Integer questionId) {
		this.questionId = questionId;
	}

	/**
	 * Returns the answer.
	 */
	public String getAnswer() {
		return answer;
	}

	/**
	 * Sets the answer.
	 */
	public void setAnswer(String answer) {
		this.answer = answer;
	}

	/**
	 * Returns the effort value.
	 */
	public String getEffort() {
		return effort;
	}

	/**
	 * Sets the effort value.
	 */
	public void setEffort(String effort) {
		this.effort = effort;
	}

	/**
	 * Returns the additional effort.
	 */
	public String getAdditionalEffort() {
		return additionalEffort;
	}

	/**
	 * Sets the additional effort.
	 */
	public void setAdditionalEffort(String additionalEffort) {
		this.additionalEffort = additionalEffort;
	}

	/**
	 * Returns the impact value.
	 */
	public String getImpact() {
		return impact;
	}

	/**
	 * Sets the impact value.
	 */
	public void setImpact(String impact) {
		this.impact = impact;
	}

	/**
	 * Returns the additional impact.
	 */
	public String getAdditionalImpact() {
		return additionalImpact;
	}

	/**
	 * Sets the additional impact.
	 */
	public void setAdditionalImpact(String additionalImpact) {
		this.additionalImpact = additionalImpact;
	}

	/**
	 * Returns the additional comments.
	 */
	public String getAdditionalComments() {
		return additionalComments;
	}

	/**
	 * Sets the additional comments.
	 */
	public void setAdditionalComments(String additionalComments) {
		this.additionalComments = additionalComments;
	}

	/**
	 * Returns the result.
	 */
	public String getResult() {
		return result;
	}

	/**
	 * Sets the result.
	 */
	public void setResult(String result) {
		this.result = result;
	}

	/**
	 * Returns a string representation of the criteria.
	 */
	@Override
	public String toString() {
		return "Criteria [title=" + title + ", questionId=" + questionId + ", answer=" + answer + ", effort=" + effort
				+ ", additionalEffort=" + additionalEffort + ", impact=" + impact + ", additionalImpact="
				+ additionalImpact + ", additionalComments=" + additionalComments + ", result=" + result + "]";
	}
}
