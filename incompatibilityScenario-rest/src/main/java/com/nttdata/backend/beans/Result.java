package com.nttdata.backend.beans;

public class Result {
	
	private String interoperabilityName;
	private String resultString;
	private Integer resultValue;
	private String interoperabilityResult;
	
	/**
	 * Default constructor.
	 */
	public Result() {
	}

	/**
	 * Constructor with all result data.
	 */
	public Result(String interoperabilityName, String resultString, Integer resultValue, String interoperabilityResult) {
		super();
		this.interoperabilityName = interoperabilityName;
		this.resultString = resultString;
		this.resultValue = resultValue;
		this.interoperabilityResult = interoperabilityResult;
	}

	/**
	 * Returns the interoperability result.
	 */
	public String getInteroperabilityResult() {
		return this.interoperabilityResult;
	}

	/**
	 * Sets the interoperability result.
	 */
	public void setInteroperabilityResult(String result) {
		this.interoperabilityResult = result;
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
	 * Returns the result string.
	 */
	public String getResultString() {
		return resultString;
	}

	/**
	 * Sets the result string.
	 */
	public void setResultString(String resultString) {
		this.resultString = resultString;
	}

	/**
	 * Returns the numeric result value.
	 */
	public Integer getResultValue() {
		return resultValue;
	}

	/**
	 * Sets the numeric result value.
	 */
	public void setResultValue(Integer resultValue) {
		this.resultValue = resultValue;
	}

	/**
	 * Returns a string representation of the result.
	 */
	@Override
	public String toString() {
		return "Result [category=" + interoperabilityName + ", resultString=" + resultString
				+ ", resultValue=" + resultValue + "]";
	}
}
