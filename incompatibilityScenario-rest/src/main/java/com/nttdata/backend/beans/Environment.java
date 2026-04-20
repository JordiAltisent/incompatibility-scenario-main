package com.nttdata.backend.beans;

public class Environment {
	
	private String sBBName;
	private String sBBId;
	private String specificationsName;
	private String specificationsId;
	
	/**
	 * Default constructor.
	 */
	public Environment() {
		super();
	}

	/**
	 * Constructor with all environment data.
	 */
	public Environment(String sbbName, String sbbId, String specificationsName, String specificationsId) {
		super();
		sBBName = sbbName;
		sBBId = sbbId;
		this.specificationsName = specificationsName;
		this.specificationsId = specificationsId;
	}
	
	/**
	 * Merges non-null values from another environment.
	 */
	public void mergeEnvironment(Environment environment) {
		if (environment.getSBBId() != null) {
			setSBBId(environment.getSBBId());
		}
		if (environment.getSBBName() != null) {
			setSBBName(environment.getSBBName());
		}
		if (environment.getSpecificationsId() != null) {
			setSpecificationsId(environment.getSpecificationsId());
		}
		if (environment.getSpecificationsName() != null) {
			setSpecificationsName(environment.getSpecificationsName());
		}
	}

	/**
	 * Returns the SBB name.
	 */
	public String getSBBName() {
		return sBBName;
	}

	/**
	 * Sets the SBB name.
	 */
	public void setSBBName(String sbbName) {
		sBBName = sbbName;
	}

	/**
	 * Returns the specifications name.
	 */
	public String getSpecificationsName() {
		return specificationsName;
	}

	/**
	 * Sets the specifications name.
	 */
	public void setSpecificationsName(String specificationsName) {
		this.specificationsName = specificationsName;
	}
	
	/**
	 * Returns the SBB ID.
	 */
	public String getSBBId() {
		return sBBId;
	}

	/**
	 * Sets the SBB ID.
	 */
	public void setSBBId(String sbbId) {
		sBBId = sbbId;
	}

	/**
	 * Returns the specifications ID.
	 */
	public String getSpecificationsId() {
		return specificationsId;
	}

	/**
	 * Sets the specifications ID.
	 */
	public void setSpecificationsId(String specificationsId) {
		this.specificationsId = specificationsId;
	}

	/**
	 * Returns a string representation of the environment.
	 */
	@Override
	public String toString() {
		return "Environment [SBBName=" + sBBName + ", SBBId=" + sBBId + ", specificationsName=" + specificationsName
				+ ", specificationsId=" + specificationsId + "]";
	}
}
