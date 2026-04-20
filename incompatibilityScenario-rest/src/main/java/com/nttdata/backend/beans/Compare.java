package com.nttdata.backend.beans;

public class Compare {
	
	private Assessment assessment1;
	private Assessment assessment2;
	
	/**
	 * Default constructor.
	 */
	public Compare() {
		super();
	}
	
	/**
	 * Constructor with two assessments.
	 */
	public Compare(Assessment ass1, Assessment ass2) {
		super();
		assessment1 = ass1;
		assessment2 = ass2;
	}

	/**
	 * Returns the first assessment.
	 */
	public Assessment getAssessment1() {
		return assessment1;
	}

	/**
	 * Sets the first assessment.
	 */
	public void setAssessment1(Assessment ass1) {
		assessment1 = ass1;
	}

	/**
	 * Returns the second assessment.
	 */
	public Assessment getAssessment2() {
		return assessment2;
	}

	/**
	 * Sets the second assessment.
	 */
	public void setAssessment2(Assessment ass2) {
		assessment2 = ass2;
	}

	/**
	 * Returns a string representation of the comparison.
	 */
	@Override
	public String toString() {
		return "Compare [Assessment1=" + assessment1 + ", Assessment2=" + assessment2 + "]";
	}
}
