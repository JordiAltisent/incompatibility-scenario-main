package com.nttdata.backend.beans;

import java.util.ArrayList;
import java.util.List;

public class Assessment {
	
	private String name;
	private String organization;
	private String email;
	private boolean isViews;
	private boolean isDimensions;
	private List<QuestionAnswers> answersList = new ArrayList<>();
	private List<Result> resultList = new ArrayList<>();
	private String globalResult;
		
	/**
	 * Default constructor.
	 */
	public Assessment() {
		super();
	}

	/**
	 * Constructor with all main assessment data.
	 */
	public Assessment(String name, String organization, String email, boolean isViews, boolean isDimensions,
			List<QuestionAnswers> answersList, List<Result> resultList) {
		super();
		this.name = name;
		this.organization = organization;
		this.email = email;
		this.isViews = isViews;
		this.answersList = answersList;
		this.isDimensions = isDimensions;
		this.resultList = resultList;
	}

	/**
	 * Returns the user name.
	 */
	public String getName() {
		return name;
	}

	/**
	 * Sets the user name.
	 */
	public void setName(String name) {
		this.name = name;
	}

	/**
	 * Returns the organization name.
	 */
	public String getOrganization() {
		return organization;
	}

	/**
	 * Sets the organization name.
	 */
	public void setOrganization(String organization) {
		this.organization = organization;
	}

	/**
	 * Returns the user email.
	 */
	public String getEmail() {
		return email;
	}

	/**
	 * Sets the user email.
	 */
	public void setEmail(String email) {
		this.email = email;
	}

	/**
	 * Indicates if views are enabled.
	 */
	public boolean isViews() {
		return isViews;
	}

	/**
	 * Sets the views flag.
	 */
	public void setViews(boolean isViews) {
		this.isViews = isViews;
	}

	/**
	 * Indicates if dimensions are enabled.
	 */
	public boolean isDimensions() {
		return isDimensions;
	}

	/**
	 * Sets the dimensions flag.
	 */
	public void setDimensions(boolean isDimensions) {
		this.isDimensions = isDimensions;
	}

	/**
	 * Returns the list of answered questions.
	 */
	public List<QuestionAnswers> getAnswerList() {
		return answersList;
	}

	/**
	 * Sets the list of answered questions.
	 */
	public void setAnswerList(List<QuestionAnswers> answerList) {
		this.answersList = answerList;
	}

	/**
	 * Returns the result list.
	 */
	public List<Result> getResultList() {
		return resultList;
	}

	/**
	 * Sets the result list.
	 */
	public void setResultList(List<Result> resultList) {
		this.resultList = resultList;
	}

	/**
	 * Returns the global result.
	 */
	public String getGlobalResult() {
		return globalResult;
	}

	/**
	 * Sets the global result.
	 */
	public void setGlobalResult(String globalResult) {
		this.globalResult = globalResult;
	}

	/**
	 * Returns a string representation of the assessment.
	 */
	@Override
	public String toString() {
		return "Assessment [name=" + name + ", organization=" + organization + ", email=" + email + ", isViews="
				+ isViews + ", isDimensions=" + isDimensions + ", answerList=" + answersList + ", resultList="
				+ resultList + ", globalResult=" + globalResult + "]";
	}
}
