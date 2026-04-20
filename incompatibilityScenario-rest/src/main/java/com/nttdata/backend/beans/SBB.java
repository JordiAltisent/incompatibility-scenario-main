package com.nttdata.backend.beans;

public class SBB {
	
	private String name;
	private String type;
	private String concept;
	
	/**
	 * Default constructor.
	 */
	public SBB() {
		super();
	}

	/**
	 * Constructor with all SBB data.
	 */
	public SBB(String name, String type, String concept, Boolean sbb, Boolean abb) {
		super();
		this.name = name;
		this.type = type;
		this.concept = concept;
	}

	/**
	 * Returns the SBB name.
	 */
	public String getName() {
		return name;
	}

	/**
	 * Sets the SBB name.
	 */
	public void setName(String name) {
		this.name = name;
	}

	/**
	 * Returns the SBB type.
	 */
	public String getType() {
		return type;
	}

	/**
	 * Sets the SBB type.
	 */
	public void setType(String type) {
		this.type = type;
	}
	
	/**
	 * Returns the SBB concept.
	 */
	public String getConcept() {
		return concept;
	}

	/**
	 * Sets the SBB concept.
	 */
	public void setConcept(String concept) {
		this.concept = concept;
	}

	/**
	 * Returns a string representation of the SBB.
	 */
	@Override
	public String toString() {
		return "SBB [name=" + name + ", type=" + type + ", concept=" + concept + "]";
	}
}
